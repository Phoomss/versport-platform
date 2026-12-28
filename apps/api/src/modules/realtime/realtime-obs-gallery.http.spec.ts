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
  MatchStatus,
  NewsStatus,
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
  type MediaAsset,
  type News,
  type Sport,
  type Team,
  type User,
} from '@versport/database';
import cookieParser from 'cookie-parser';
import type { Server, Socket } from 'socket.io';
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
import { MatchesScoringModule } from '../matches-scoring/matches-scoring.module';
import { NewsMediaModule } from '../news-media/news-media.module';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { LiveScoreGateway } from './gateways/live-score.gateway';
import { eventRoom, matchRoom, obsRoom, REALTIME_EVENTS } from './interfaces/realtime.interfaces';
import { RealtimeModule } from './realtime.module';
import { RealtimePublisherService } from './services/realtime-publisher.service';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Sprint 2.2 Integration — Real-Time WebSocket Gateway, OBS Overlay, Media Gallery & Live Ticker', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let gateway: LiveScoreGateway;
  let publisher: RealtimePublisherService;
  let enqueueMediaSpy: jest.Mock;

  const eventPublicId = generateUuidV7();
  const eventPrivateId = generateUuidV7();
  const adminId = generateUuidV7();
  const sportId = generateUuidV7();
  const divisionId = generateUuidV7();
  const team1Id = generateUuidV7();
  const team2Id = generateUuidV7();
  const entry1Id = generateUuidV7();
  const entry2Id = generateUuidV7();
  const matchId = generateUuidV7();

  const initialObsToken = 'obs-256bit-token-initial-abcdef1234567890abcdef1234567890';
  let rotatedObsToken: string;

  let eventsBySlug: Map<string, Event>;
  let eventsById: Map<string, Event>;
  let matches: Match[];
  let matchEntries: MatchEntry[];
  let newsRows: News[];
  let mediaRows: MediaAsset[];
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;

  // Captured Socket.IO emissions
  const emittedEvents: Array<{ targets: string | string[]; event: string; payload: unknown }> = [];
  const disconnectedRooms: string[] = [];

  beforeAll(async () => {
    const now = new Date();
    const adminUser: User = {
      id: adminId,
      username: 'admin-rt',
      email: 'admin-rt@versport.local',
      passwordHash: 'hashed',
      fullName: 'Realtime Admin',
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
    };
    usersById = new Map([[adminId, adminUser]]);

    const publicEvent: Event = {
      id: eventPublicId,
      slug: 'su-live',
      institutionName: 'Silpakorn University',
      name: 'SU Live Games',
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

    const privateEvent: Event = {
      ...publicEvent,
      id: eventPrivateId,
      slug: 'su-private',
      name: 'Private Draft Games',
      status: EventStatus.draft,
      isPublic: false,
    };

    eventsBySlug = new Map([
      [publicEvent.slug, publicEvent],
      [privateEvent.slug, privateEvent],
    ]);
    eventsById = new Map([
      [publicEvent.id, publicEvent],
      [privateEvent.id, privateEvent],
    ]);

    const sport: Sport = {
      id: sportId,
      eventId: eventPublicId,
      name: 'Basketball',
      slug: 'basketball',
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
      defaultMatchDurationMin: 60,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const division: Division = {
      id: divisionId,
      eventId: eventPublicId,
      sportId,
      name: 'Men Basketball',
      format: DivisionFormat.knockout,
      thirdPlaceRule: ThirdPlaceRule.single,
      scoreType: ScoreType.points,
      tieBreakerRules: { schema_version: 1, criteria: ['points'] },
      scoringConfig: null,
      qualificationConfig: null,
      createdAt: now,
      updatedAt: now,
    };

    const teamsById = new Map<string, Team>([
      [
        team1Id,
        {
          id: team1Id,
          eventId: eventPublicId,
          name: 'Faculty of Science',
          shortName: 'SCI',
          colorHex: '#2563EB',
          logoUrl: 'https://cdn.versport.local/sci.webp',
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        team2Id,
        {
          id: team2Id,
          eventId: eventPublicId,
          name: 'Faculty of Arts',
          shortName: 'ART',
          colorHex: '#E11D48',
          logoUrl: 'https://cdn.versport.local/art.webp',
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
          eventId: eventPublicId,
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
          eventId: eventPublicId,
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
    ]);

    matches = [
      {
        id: matchId,
        eventId: eventPublicId,
        divisionId,
        venueId: null,
        roundNumber: 1,
        matchNumber: 1,
        stage: 'Final',
        groupName: null,
        startAt: now,
        durationMinutes: 60,
        scheduledEndAt: new Date(now.getTime() + 60 * 60_000),
        status: MatchStatus.live,
        isBye: false,
        nextMatchId: null,
        nextSlot: null,
        loserNextMatchId: null,
        loserNextSlot: null,
        resultStatus: ResultStatus.live_provisional,
        obsOverlayToken: initialObsToken,
        reportedBy: adminId,
        verifiedBy: null,
        verifiedAt: null,
        officializedAt: null,
        isUnlocked: false,
        unlockedBy: null,
        unlockedAt: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
    ];

    matchEntries = [
      {
        id: generateUuidV7(),
        eventId: eventPublicId,
        matchId,
        entryId: entry1Id,
        slot: 1,
        scoreNumeric: 42 as unknown as MatchEntry['scoreNumeric'],
        scoreDisplay: '42',
        scoreDetail: { q1: 20, q2: 22 },
        outcome: null,
        rankPosition: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: generateUuidV7(),
        eventId: eventPublicId,
        matchId,
        entryId: entry2Id,
        slot: 2,
        scoreNumeric: 38 as unknown as MatchEntry['scoreNumeric'],
        scoreDisplay: '38',
        scoreDetail: { q1: 18, q2: 20 },
        outcome: null,
        rankPosition: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
    ];

    newsRows = [];
    mediaRows = [];
    auditLogs = [];

    const memberships: Array<
      EventMembership & { scorekeeperAssignments: Array<{ sportId: string }> }
    > = [
      {
        id: generateUuidV7(),
        eventId: eventPublicId,
        userId: adminId,
        role: EventRole.event_admin,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
    ];

    const hydrateMatch = (m: Match) => ({
      ...m,
      event: eventsById.get(m.eventId),
      division: { ...division, sport },
      venue: null,
      nextMatch: null,
      loserNextMatch: null,
      matchEntries: matchEntries
        .filter((me) => me.matchId === m.id)
        .map((me) => {
          const entry = entriesById.get(me.entryId)!;
          return {
            ...me,
            entry: {
              ...entry,
              team: teamsById.get(entry.teamId),
            },
          };
        }),
    });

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
      match: {
        findFirst: jest.fn(({ where }: { where: { id?: string; eventId: string } }) => {
          const m = matches.find(
            (row) => row.eventId === where.eventId && (!where.id || row.id === where.id),
          );
          return Promise.resolve(m ? hydrateMatch(m) : null);
        }),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<Match> }) => {
          const idx = matches.findIndex((m) => m.id === where.id);
          const current = matches[idx]!;
          matches[idx] = { ...current, ...data, updatedAt: new Date() };
          return Promise.resolve(hydrateMatch(matches[idx]!));
        }),
      },
      matchEntry: {
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<MatchEntry> }) => {
          const idx = matchEntries.findIndex((me) => me.id === where.id);
          const current = matchEntries[idx]!;
          matchEntries[idx] = { ...current, ...data, updatedAt: new Date() };
          return Promise.resolve(matchEntries[idx]);
        }),
      },
      news: {
        findMany: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              status?: NewsStatus;
              isTicker?: boolean;
              deletedAt?: null;
              OR?: Array<{ tickerExpiresAt?: null | { gt: Date } }>;
            };
          }) => {
            const filtered = newsRows.filter((n) => {
              if (n.eventId !== where.eventId) return false;
              if (where.deletedAt === null && n.deletedAt !== null) return false;
              if (where.status && n.status !== where.status) return false;
              if (where.isTicker !== undefined && n.isTicker !== where.isTicker) return false;
              if (where.OR) {
                const nowGate = where.OR.find((c) => c.tickerExpiresAt && 'gt' in c.tickerExpiresAt)
                  ?.tickerExpiresAt as { gt: Date } | undefined;
                if (nowGate && n.tickerExpiresAt && n.tickerExpiresAt <= nowGate.gt) {
                  return false;
                }
              }
              return true;
            });
            return Promise.resolve(
              filtered.map((n) => ({
                ...n,
                author: { id: adminId, username: 'admin-rt', fullName: 'Realtime Admin' },
              })),
            );
          },
        ),
        findFirst: jest.fn(
          ({
            where,
          }: {
            where: { id?: string; eventId: string; slug?: string; deletedAt?: null };
          }) => {
            const found = newsRows.find((n) => {
              if (n.eventId !== where.eventId) return false;
              if (where.id && n.id !== where.id) return false;
              if (where.slug && n.slug !== where.slug) return false;
              if (where.deletedAt === null && n.deletedAt !== null) return false;
              return true;
            });
            return Promise.resolve(
              found
                ? {
                    ...found,
                    author: { id: adminId, username: 'admin-rt', fullName: 'Realtime Admin' },
                  }
                : null,
            );
          },
        ),
        create: jest.fn(({ data }: { data: Partial<News> }) => {
          const ts = new Date();
          const row: News = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            authorId: data.authorId!,
            title: data.title!,
            slug: data.slug!,
            category: data.category ?? 'general',
            content: data.content!,
            coverImage: data.coverImage ?? null,
            isPinned: data.isPinned ?? false,
            isTicker: data.isTicker ?? false,
            tickerExpiresAt: data.tickerExpiresAt ?? null,
            status: data.status ?? NewsStatus.draft,
            publishedAt: data.publishedAt ?? null,
            deletedAt: null,
            createdAt: ts,
            updatedAt: ts,
          };
          newsRows.push(row);
          return Promise.resolve({
            ...row,
            author: { id: adminId, username: 'admin-rt', fullName: 'Realtime Admin' },
          });
        }),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<News> }) => {
          const idx = newsRows.findIndex((n) => n.id === where.id);
          const current = newsRows[idx]!;
          newsRows[idx] = { ...current, ...data, updatedAt: new Date() };
          return Promise.resolve({
            ...newsRows[idx]!,
            author: { id: adminId, username: 'admin-rt', fullName: 'Realtime Admin' },
          });
        }),
      },
      mediaAsset: {
        findMany: jest.fn(
          ({
            where,
            skip = 0,
            take = 20,
          }: {
            where: {
              eventId: string;
              deletedAt?: null;
              matchId?: string;
              newsId?: string;
              category?: string | null;
            };
            skip?: number;
            take?: number;
          }) => {
            const filtered = mediaRows.filter((m) => {
              if (m.eventId !== where.eventId) return false;
              if (where.deletedAt === null && m.deletedAt !== null) return false;
              if (where.matchId && m.matchId !== where.matchId) return false;
              if (where.newsId && m.newsId !== where.newsId) return false;
              if (where.category !== undefined && m.category !== where.category) return false;
              return true;
            });
            return Promise.resolve(filtered.slice(skip, skip + take));
          },
        ),
        count: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              deletedAt?: null;
              matchId?: string;
              newsId?: string;
              category?: string | null;
            };
          }) =>
            Promise.resolve(
              mediaRows.filter((m) => {
                if (m.eventId !== where.eventId) return false;
                if (where.deletedAt === null && m.deletedAt !== null) return false;
                if (where.matchId && m.matchId !== where.matchId) return false;
                if (where.newsId && m.newsId !== where.newsId) return false;
                if (where.category !== undefined && m.category !== where.category) return false;
                return true;
              }).length,
            ),
        ),
        findFirst: jest.fn(
          ({ where }: { where: { id: string; eventId: string; deletedAt?: null } }) =>
            Promise.resolve(
              mediaRows.find(
                (m) =>
                  m.id === where.id &&
                  m.eventId === where.eventId &&
                  (where.deletedAt !== null || m.deletedAt === null),
              ) ?? null,
            ),
        ),
        groupBy: jest.fn(({ where }: { where: { eventId: string } }) =>
          [
            ...new Set(
              mediaRows
                .filter(
                  (row) =>
                    row.eventId === where.eventId &&
                    row.deletedAt === null &&
                    row.category !== null,
                )
                .map(({ category }) => category),
            ),
          ].map((category) => ({ category })),
        ),
        updateMany: jest.fn(
          ({
            where,
            data,
          }: {
            where: Pick<MediaAsset, 'id' | 'eventId' | 'deletedAt' | 'category'>;
            data: Pick<MediaAsset, 'category'>;
          }) => {
            const index = mediaRows.findIndex(
              (item) =>
                item.id === where.id &&
                item.eventId === where.eventId &&
                item.deletedAt === where.deletedAt &&
                item.category === where.category,
            );
            if (index < 0) return { count: 0 };
            mediaRows[index] = { ...mediaRows[index]!, ...data };
            return { count: 1 };
          },
        ),
        findFirstOrThrow: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          mediaRows.find(
            (item) =>
              item.id === where.id && item.eventId === where.eventId && item.deletedAt === null,
          )!,
        ),
        create: jest.fn(({ data }: { data: Partial<MediaAsset> }) => {
          const row: MediaAsset = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            matchId: data.matchId ?? null,
            newsId: data.newsId ?? null,
            fileUrl: data.fileUrl!,
            caption: data.caption ?? null,
            category: data.category ?? null,
            mimeType: data.mimeType ?? null,
            fileSizeBytes: data.fileSizeBytes ?? null,
            uploadedBy: data.uploadedBy!,
            deletedAt: null,
            createdAt: new Date(),
          };
          mediaRows.push(row);
          return Promise.resolve(row);
        }),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<MediaAsset> }) => {
          const idx = mediaRows.findIndex((m) => m.id === where.id);
          const current = mediaRows[idx]!;
          mediaRows[idx] = { ...current, ...data };
          return Promise.resolve(mediaRows[idx]);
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
          findUnique: jest.fn(({ where }: { where: { slug?: string; id?: string } }) => {
            if (where.slug) return Promise.resolve(eventsBySlug.get(where.slug) ?? null);
            if (where.id) return Promise.resolve(eventsById.get(where.id) ?? null);
            return Promise.resolve(null);
          }),
        },
        match: {
          findUnique: jest.fn(({ where }: { where: { obsOverlayToken: string } }) => {
            const m = matches.find((row) => row.obsOverlayToken === where.obsOverlayToken);
            return Promise.resolve(m ? hydrateMatch(m) : null);
          }),
        },
        auditLog: { create: jest.fn() },
      },
      withTenant: jest.fn(async (_eventId: string, fn: (tx: unknown) => Promise<unknown>) =>
        fn(txMock),
      ),
    };

    const redisMock = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue('OK'),
      del: jest.fn().mockResolvedValue(1),
      exists: jest.fn().mockResolvedValue(0),
    };

    enqueueMediaSpy = jest.fn().mockResolvedValue('job-media-gallery');
    const storageMock = {
      uploadWithRollback: jest.fn(
        async (
          input: { eventId: string },
          persist: (u: {
            bucket: string;
            key: string;
            publicUrl: string | null;
            mimeType: string;
            sizeBytes: number;
          }) => Promise<unknown>,
        ) =>
          persist({
            bucket: 'versport-public',
            key: `events/${input.eventId}/gallery/photo.png`,
            publicUrl: `https://cdn.versport.local/events/${input.eventId}/gallery/photo.png`,
            mimeType: 'image/png',
            sizeBytes: VALID_PNG.length,
          }),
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
        RealtimeModule,
        MatchesScoringModule,
        NewsMediaModule,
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
      .useValue({ enqueueMediaCompression: enqueueMediaSpy })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1', {
      exclude: ['health', 'metrics', 'obs/overlay/:token', 'verify/:verify_code'],
    });
    app.use(cookieParser());
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    jwtService = moduleRef.get(JwtService);
    gateway = moduleRef.get(LiveScoreGateway);
    publisher = moduleRef.get(RealtimePublisherService);

    // Attach mock Socket.IO server to verify exact room emissions & OBS disconnects
    const fakeServer = {
      to: (targets: string | string[]) => ({
        emit: (event: string, payload: unknown) => {
          emittedEvents.push({ targets, event, payload });
        },
      }),
      in: (room: string) => ({
        disconnectSockets: () => {
          disconnectedRooms.push(room);
        },
      }),
    } as unknown as Server;
    gateway.afterInit(fakeServer);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  async function signAdminToken(): Promise<string> {
    const user = usersById.get(adminId)!;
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

  function makeMockSocket() {
    const joined: string[] = [];
    const left: string[] = [];
    const socket = {
      join: jest.fn(async (room: string) => {
        joined.push(room);
      }),
      leave: jest.fn(async (room: string) => {
        left.push(room);
      }),
    } as unknown as Socket;
    return { socket, joined, left };
  }

  describe('1. LiveScoreGateway Rooms, Reconnect Resync & Heartbeat (FR-07.1, FR-07.2)', () => {
    it('allows joining public event room and rejects private/draft event room', async () => {
      const { socket, joined, left } = makeMockSocket();

      const okRes = await gateway.handleJoinEvent(socket, { slug: 'su-live' });
      expect(okRes.ok).toBe(true);
      expect(joined).toContain(eventRoom(eventPublicId));

      const deniedRes = await gateway.handleJoinEvent(socket, { slug: 'su-private' });
      expect(deniedRes.ok).toBe(false);

      const leaveRes = await gateway.handleLeaveEvent(socket, { eventId: eventPublicId });
      expect(leaveRes.ok).toBe(true);
      expect(left).toContain(eventRoom(eventPublicId));
    });

    it('joins match room with full Reconnect Resync payload including isProvisional flag (BR-007)', async () => {
      const { socket, joined, left } = makeMockSocket();

      const res = await gateway.handleJoinMatch(socket, { slug: 'su-live', matchId });
      expect(res.ok).toBe(true);
      expect(joined).toEqual(
        expect.arrayContaining([matchRoom(matchId), eventRoom(eventPublicId)]),
      );
      expect(res.resync).toMatchObject({
        matchId,
        isProvisional: true,
        status: MatchStatus.live,
        resultStatus: ResultStatus.live_provisional,
      });

      const badRes = await gateway.handleJoinMatch(socket, { slug: '', matchId: '' });
      expect(badRes.ok).toBe(false);

      await gateway.handleLeaveMatch(socket, { matchId });
      expect(left).toContain(matchRoom(matchId));
    });

    it('joins OBS room with valid 256-bit token, rejects invalid token, and responds to heartbeat', async () => {
      const { socket, joined } = makeMockSocket();

      const obsOk = await gateway.handleJoinObs(socket, { token: initialObsToken });
      expect(obsOk.ok).toBe(true);
      expect(JSON.stringify(obsOk).includes(initialObsToken)).toBe(false);
      expect(joined).toContain(obsRoom(initialObsToken));
      expect(obsOk.resync).toMatchObject({
        matchId,
        isProvisional: true,
        sportName: 'Basketball',
      });

      const obsInvalid = await gateway.handleJoinObs(socket, { token: 'invalid-short' });
      expect(obsInvalid.ok).toBe(false);

      const hb = gateway.handleHeartbeat();
      expect(hb.ok).toBe(true);
      expect(hb.pong).toBe(true);
    });
  });

  describe('2. OBS Overlay Endpoint, REST Polling Fallback & Post-Commit Broadcasts', () => {
    it('serves GET /obs/overlay/:token with OBS frame-ancestors header and no X-Frame-Options', async () => {
      const res = await request(app.getHttpServer())
        .get(`/obs/overlay/${initialObsToken}`)
        .expect(200);

      expect(res.headers['content-security-policy']).toBe('frame-ancestors *');
      expect(res.headers['x-frame-options']).toBeUndefined();
      expect(res.headers['cache-control']).toContain('no-store');
      expect(res.body.matchId).toBe(matchId);
      expect(res.body.isProvisional).toBe(true);
      expect(res.body.entries).toHaveLength(2);
      expect(res.body.entries[0].colorHex).toBe('#2563EB');
    });

    it('serves REST polling fallback GET /api/v1/public/e/:slug/matches/:matchId/live', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-live/matches/${matchId}/live`)
        .expect(200);

      expect(res.body.matchId).toBe(matchId);
      expect(res.body.isProvisional).toBe(true);
      expect(res.body.entries[0].scoreNumeric).toBe(42);
      expect(res.body.serverTime).toBeTruthy();

      // Private event returns 404
      await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-private/matches/${matchId}/live`)
        .expect(404);
    });

    it('broadcasts match:score_updated post-commit on live score update & revokes old OBS room on token rotation', async () => {
      const adminToken = await signAdminToken();
      emittedEvents.length = 0;

      await request(app.getHttpServer())
        .patch(`/api/v1/e/su-live/matches/${matchId}/score`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          version: 1,
          entries: [
            { entryId: entry1Id, scoreNumeric: 50, scoreDisplay: '50' },
            { entryId: entry2Id, scoreNumeric: 44, scoreDisplay: '44' },
          ],
        })
        .expect(200);

      const scoreBroadcast = emittedEvents.find(
        (e) => e.event === REALTIME_EVENTS.MATCH_SCORE_UPDATED,
      );
      expect(scoreBroadcast).toBeDefined();
      expect(scoreBroadcast!.payload).not.toHaveProperty('obsOverlayToken');
      expect(JSON.stringify(scoreBroadcast).includes(initialObsToken)).toBe(false);
      expect(scoreBroadcast!.targets).toEqual(
        expect.arrayContaining([
          eventRoom(eventPublicId),
          matchRoom(matchId),
          obsRoom(initialObsToken),
        ]),
      );
      expect((scoreBroadcast!.payload as { isProvisional: boolean }).isProvisional).toBe(true);

      // Rotate OBS token -> revokes old room, disconnects sockets, old GET /obs/overlay returns 404
      const rotateRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-live/matches/${matchId}/obs-token/rotate`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      rotatedObsToken = rotateRes.body.obsOverlayToken;
      expect(rotatedObsToken).not.toBe(initialObsToken);
      expect(disconnectedRooms).toContain(obsRoom(initialObsToken));

      await request(app.getHttpServer()).get(`/obs/overlay/${initialObsToken}`).expect(404);
      await request(app.getHttpServer()).get(`/obs/overlay/${rotatedObsToken}`).expect(200);

      // Medal update emission helper
      publisher.emitMedalUpdated({
        eventId: eventPublicId,
        divisionId,
        reason: 'placements_recorded',
        emittedAt: new Date().toISOString(),
      });
      expect(emittedEvents.some((e) => e.event === REALTIME_EVENTS.MEDAL_UPDATED)).toBe(true);
    });
  });

  describe('3. Media Gallery Upload/Soft-Delete & Live Ticker Auto-Expiry (FR-02.2)', () => {
    let uploadedMediaId: string;

    it('uploads gallery photo linked to matchId, queues WebP compression, lists publicly, and soft-deletes', async () => {
      const adminToken = await signAdminToken();

      // Missing file -> 422
      await request(app.getHttpServer())
        .post('/api/v1/e/su-live/media')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('caption', 'No file')
        .expect(422);

      // Unknown matchId -> 404
      await request(app.getHttpServer())
        .post('/api/v1/e/su-live/media')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('matchId', generateUuidV7())
        .attach('file', VALID_PNG, 'missing-match.png')
        .expect(404);

      // Valid gallery photo upload
      const uploadRes = await request(app.getHttpServer())
        .post('/api/v1/e/su-live/media')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('matchId', matchId)
        .field('caption', 'Final match highlight')
        .field('category', '  พิธี   เปิด  ')
        .attach('file', VALID_PNG, 'highlight.png')
        .expect(201);

      uploadedMediaId = uploadRes.body.id;
      expect(uploadRes.body.matchId).toBe(matchId);
      expect(uploadRes.body.caption).toBe('Final match highlight');
      expect(uploadRes.body.category).toBe('พิธี เปิด');
      expect(enqueueMediaSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          targetTable: 'media_assets',
          targetId: uploadedMediaId,
          targetColumn: 'file_url',
        }),
      );

      // Public gallery filtered by matchId
      const pubRes = await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-live/media?matchId=${matchId}`)
        .expect(200);
      expect(pubRes.body.items).toHaveLength(1);
      expect(pubRes.body.items[0].id).toBe(uploadedMediaId);
      expect(pubRes.body.items[0]).not.toHaveProperty('category');

      // Tenant gallery list
      const adminList = await request(app.getHttpServer())
        .get('/api/v1/e/su-live/media')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(adminList.body.items).toHaveLength(1);

      const gallery = '/api/v1/e/su-live/media';
      const auth = `Bearer ${adminToken}`;
      const categoryPath = `${gallery}/${uploadedMediaId}/category`;
      const otherEventImage = {
        ...mediaRows.find(({ id }) => id === uploadedMediaId)!,
        id: generateUuidV7(),
        eventId: eventPrivateId,
        category: 'Other event category',
      };
      mediaRows.push(otherEventImage);
      await request(app.getHttpServer())
        .patch(`${gallery}/${otherEventImage.id}/category`)
        .set('Authorization', auth)
        .send({ category: 'Other event changed' })
        .expect(404);
      await request(app.getHttpServer())
        .get(`${gallery}/categories`)
        .set('Authorization', auth)
        .expect(200)
        .expect(({ body }) => expect(body).toEqual(['พิธี เปิด']));
      await request(app.getHttpServer())
        .get(gallery)
        .query({ category: 'พิธี เปิด' })
        .set('Authorization', auth)
        .expect(200)
        .expect(({ body }) => expect(body.pagination.total).toBe(1));
      await request(app.getHttpServer())
        .patch(categoryPath)
        .set('Authorization', auth)
        .send({ category: 'x'.repeat(81) })
        .expect(422);
      await request(app.getHttpServer())
        .patch(categoryPath)
        .set('Authorization', auth)
        .send({ category: 'การแข่งขัน' })
        .expect(200)
        .expect(({ body }) =>
          expect(body).toMatchObject({
            category: 'การแข่งขัน',
            fileUrl: uploadRes.body.fileUrl,
            matchId,
          }),
        );
      expect(auditLogs).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            action: 'MEDIA_ASSET_CATEGORY_UPDATED',
            oldValue: expect.objectContaining({ category: 'พิธี เปิด' }),
            newValue: expect.objectContaining({ category: 'การแข่งขัน' }),
          }),
        ]),
      );
      await request(app.getHttpServer())
        .patch(categoryPath)
        .set('Authorization', auth)
        .send({ category: null })
        .expect(200);
      await request(app.getHttpServer())
        .get(gallery)
        .query({ uncategorized: 'true' })
        .set('Authorization', auth)
        .expect(200)
        .expect(({ body }) =>
          expect(body.items).toEqual([expect.objectContaining({ category: null })]),
        );
      await request(app.getHttpServer())
        .get(`${gallery}/categories`)
        .set('Authorization', auth)
        .expect(200)
        .expect(({ body }) => expect(body).toEqual([]));

      // Soft-delete hides it from public & tenant gallery
      await request(app.getHttpServer())
        .delete(`/api/v1/e/su-live/media/${uploadedMediaId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const pubAfterDelete = await request(app.getHttpServer())
        .get('/api/v1/public/e/su-live/media')
        .expect(200);
      expect(pubAfterDelete.body.items).toHaveLength(0);
    });

    it('emits ticker:updated on ticker creation/deletion and filters out expired tickers automatically', async () => {
      const adminToken = await signAdminToken();
      emittedEvents.length = 0;

      // Active ticker (expires in +1 hour)
      const activeTickerRes = await request(app.getHttpServer())
        .post('/api/v1/e/su-live/news')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Final starts in 10 minutes!',
          slug: 'ticker-active-1',
          content: '<p>Court 1</p>',
          isTicker: true,
          status: 'published',
          tickerExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
        })
        .expect(201);

      expect(activeTickerRes.body.tickerExpiresAt).toBeTruthy();
      expect(
        emittedEvents.some(
          (e) =>
            e.event === REALTIME_EVENTS.TICKER_UPDATED &&
            (e.payload as { action: string }).action === 'published',
        ),
      ).toBe(true);

      // Expired ticker (expired 1 minute ago)
      await request(app.getHttpServer())
        .post('/api/v1/e/su-live/news')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Old expired announcement',
          slug: 'ticker-expired-1',
          content: '<p>Expired</p>',
          isTicker: true,
          status: 'published',
          tickerExpiresAt: new Date(Date.now() - 60_000).toISOString(),
        })
        .expect(201);

      // Public /tickers returns ONLY the non-expired ticker
      const tickersRes = await request(app.getHttpServer())
        .get('/api/v1/public/e/su-live/tickers')
        .expect(200);
      expect(tickersRes.body).toHaveLength(1);
      expect(tickersRes.body[0].slug).toBe('ticker-active-1');

      // Soft-delete active ticker emits ticker:updated (action: 'removed')
      await request(app.getHttpServer())
        .delete(`/api/v1/e/su-live/news/${activeTickerRes.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(
        emittedEvents.some(
          (e) =>
            e.event === REALTIME_EVENTS.TICKER_UPDATED &&
            (e.payload as { action: string }).action === 'removed',
        ),
      ).toBe(true);
    });
  });

  describe('P2.4 Server-Side Match Result Social Card PNG (FR-09.2, Zero-Chromium)', () => {
    it('renders a valid 1080x1080 PNG social card for public matches and returns 404 for private/draft events', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-live/matches/${matchId}/social-card.png`)
        .buffer(true)
        .parse((resStream, callback) => {
          const chunks: Buffer[] = [];
          resStream.on('data', (chunk: Buffer) => chunks.push(chunk));
          resStream.on('end', () => callback(null, Buffer.concat(chunks)));
        })
        .expect(200);

      expect(res.headers['content-type']).toContain('image/png');
      expect(res.headers['cache-control']).toContain('public');
      const pngBuffer = res.body as Buffer;
      expect(Buffer.isBuffer(pngBuffer)).toBe(true);
      // Verify PNG magic signature: 89 50 4E 47 0D 0A 1A 0A
      expect(
        pngBuffer
          .subarray(0, 8)
          .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
      ).toBe(true);
      // Verify PNG IHDR width = 1080 and height = 1080 (bytes 16..23)
      expect(pngBuffer.readUInt32BE(16)).toBe(1080);
      expect(pngBuffer.readUInt32BE(20)).toBe(1080);

      // Private / draft event returns 404
      await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-draft/matches/${matchId}/social-card.png`)
        .expect(404);
    });
  });
});
