import { Controller, Get, type INestApplication, Param, UseGuards } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import {
  EventRole,
  EventStatus,
  generateUuidV7,
  type Event,
  type EventMembership,
  type RefreshToken,
  type ScorekeeperAssignment,
  type Sport,
  type Team,
  type User,
} from '@versport/database';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthModule } from '../auth/auth.module';
import { AUTH_ERROR_CODES } from '../auth/constants/auth.constants';
import { OneTimeTokenService } from '../auth/services/one-time-token.service';
import { PasswordService } from '../auth/services/password.service';
import { EventRoles } from '../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../tenant-context/guards/event-slug.guard';
import { SportScopeGuard } from '../tenant-context/guards/sport-scope.guard';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { USER_AUDIT_ACTIONS, USER_LIMITS } from './constants/users.constants';
import { UsersModule } from './users.module';

/**
 * Test-only route used to verify AC-FR-35 end-to-end:
 * Scorekeeper assigned Sport A can access Sport A (200) and is rejected on Sport B (403).
 */
@Controller('e/:slug/test-sport-scope')
@EventRoles(EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.EVENT_ADMIN)
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard, SportScopeGuard)
class TestSportScopeController {
  @Get(':sportId')
  checkSportScope(@Param('sportId') sportId: string) {
    return { allowed: true, sportId };
  }
}

describe('User Management HTTP Integration (FR-13.1, FR-13.3, PERM-ACC-01..03, DEC-SEC-001)', () => {
  let app: INestApplication;
  let passwordService: PasswordService;
  let oneTimeTokenService: OneTimeTokenService;

  let users: Map<string, User>;
  let events: Map<string, Event>;
  let teams: Map<string, Team>;
  let sports: Map<string, Sport>;
  let memberships: Map<string, EventMembership>;
  let assignments: Map<string, ScorekeeperAssignment>;
  let refreshTokens: Map<string, RefreshToken>;
  let auditLogs: Array<Record<string, unknown>>;
  let redisStore: Map<string, { value: string; expiresAt: number | null }>;

  let superAdmin: User;
  let eventAdminA: User;
  let multiEventUser: User;
  let eventA: Event;
  let eventB: Event;
  let archivedEvent: Event;
  let teamA1: Team;
  let teamB1: Team;
  let sportA1: Sport;
  let sportA2: Sport;
  let sportB1: Sport;
  let sportADeleted: Sport;
  let eventAdminAMembership: EventMembership;
  let multiUserMembershipA: EventMembership;
  let multiUserMembershipB: EventMembership;

  async function loginAs(identifier: string, password = 'Admin@Versport2026!'): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier, password })
      .expect(200);
    return res.body.accessToken as string;
  }

  beforeAll(async () => {
    users = new Map();
    events = new Map();
    teams = new Map();
    sports = new Map();
    memberships = new Map();
    assignments = new Map();
    refreshTokens = new Map();
    auditLogs = [];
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

    const matchesUserWhere = (u: User, where?: Record<string, unknown>): boolean => {
      if (!where) return true;
      if (where.id !== undefined && u.id !== where.id) return false;
      if (where.isActive !== undefined && u.isActive !== where.isActive) return false;
      if (where.isSuperAdmin !== undefined && u.isSuperAdmin !== where.isSuperAdmin) return false;
      if (
        where.mustChangePassword !== undefined &&
        u.mustChangePassword !== where.mustChangePassword
      )
        return false;
      if (where.NOT && typeof where.NOT === 'object') {
        const notObj = where.NOT as { id?: string };
        if (notObj.id && u.id === notObj.id) return false;
      }
      if (Array.isArray(where.OR)) {
        const anyMatch = where.OR.some((clause: Record<string, unknown>) => {
          for (const field of ['username', 'email', 'fullName'] as const) {
            const cond = clause[field];
            if (!cond) continue;
            if (typeof cond === 'string' && u[field].toLowerCase() === cond.toLowerCase()) {
              return true;
            }
            if (
              typeof cond === 'object' &&
              'contains' in cond &&
              typeof (cond as { contains: string }).contains === 'string'
            ) {
              if (
                u[field]
                  .toLowerCase()
                  .includes((cond as { contains: string }).contains.toLowerCase())
              ) {
                return true;
              }
            }
          }
          return false;
        });
        if (!anyMatch) return false;
      }
      return true;
    };

    const hydrateMembership = (
      m: EventMembership,
      include?: Record<string, unknown>,
      scopedEventId?: string,
    ) => {
      const result: Record<string, unknown> = { ...m };
      if (include?.user) {
        result.user = users.get(m.userId) ?? null;
      }
      if (include?.team) {
        result.team = m.teamId ? (teams.get(m.teamId) ?? null) : null;
      }
      if (include?.scorekeeperAssignments) {
        const saRows = Array.from(assignments.values())
          .filter(
            (a) => a.membershipId === m.id && (scopedEventId ? a.eventId === scopedEventId : true),
          )
          .map((a) => ({
            ...a,
            sport: sports.get(a.sportId) ?? null,
          }));
        result.scorekeeperAssignments = saRows;
      }
      return result;
    };

    const createTenantDelegate = (scopedEventId: string) => {
      const filterMemberships = (where?: Record<string, unknown>) => {
        return Array.from(memberships.values()).filter((m) => {
          // Simulate PostgreSQL FORCE ROW LEVEL SECURITY (`app.current_event_id`)
          if (m.eventId !== scopedEventId) return false;
          if (!where) return true;
          if (where.id !== undefined && m.id !== where.id) return false;
          if (where.eventId !== undefined && m.eventId !== where.eventId) return false;
          if (where.userId !== undefined && m.userId !== where.userId) return false;
          if (where.role !== undefined && m.role !== where.role) return false;
          if (where.teamId !== undefined && m.teamId !== where.teamId) return false;
          if (where.isActive !== undefined && m.isActive !== where.isActive) return false;
          if (where.NOT && typeof where.NOT === 'object') {
            const notObj = where.NOT as { id?: string };
            if (notObj.id && m.id === notObj.id) return false;
          }
          if (where.user && typeof where.user === 'object') {
            const u = users.get(m.userId);
            if (!u || !matchesUserWhere(u, where.user as Record<string, unknown>)) return false;
          }
          return true;
        });
      };

      return {
        eventMembership: {
          findMany: jest.fn(
            async ({
              where,
              include,
              skip = 0,
              take,
            }: {
              where?: Record<string, unknown>;
              include?: Record<string, unknown>;
              skip?: number;
              take?: number;
            }) => {
              const matched = filterMemberships(where);
              const sliced = take !== undefined ? matched.slice(skip, skip + take) : matched;
              return sliced.map((m) => hydrateMembership(m, include, scopedEventId));
            },
          ),
          count: jest.fn(async ({ where }: { where?: Record<string, unknown> }) => {
            return filterMemberships(where).length;
          }),
          findFirst: jest.fn(
            async ({
              where,
              include,
            }: {
              where?: Record<string, unknown>;
              include?: Record<string, unknown>;
            }) => {
              const found = filterMemberships(where)[0];
              return found ? hydrateMembership(found, include, scopedEventId) : null;
            },
          ),
          create: jest.fn(
            async ({
              data,
            }: {
              data: {
                eventId: string;
                userId: string;
                role: EventRole;
                teamId?: string | null;
                isActive?: boolean;
              };
            }) => {
              if (data.eventId !== scopedEventId) {
                throw new Error('RLS violation on event_memberships insert');
              }
              const record: EventMembership = {
                id: generateUuidV7(),
                eventId: data.eventId,
                userId: data.userId,
                role: data.role,
                teamId: data.teamId ?? null,
                isActive: data.isActive ?? true,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              memberships.set(record.id, record);
              return { ...record };
            },
          ),
          update: jest.fn(
            async ({ where, data }: { where: { id: string }; data: Partial<EventMembership> }) => {
              const existing = memberships.get(where.id);
              if (!existing || existing.eventId !== scopedEventId) {
                throw new Error('Membership not found in tenant scope');
              }
              const updated: EventMembership = {
                ...existing,
                ...data,
                updatedAt: new Date(),
              };
              memberships.set(existing.id, updated);
              return { ...updated };
            },
          ),
        },
        team: {
          findFirst: jest.fn(async ({ where }: { where: { id?: string; eventId?: string } }) => {
            for (const t of teams.values()) {
              if (t.eventId !== scopedEventId) continue;
              if (where.id && t.id !== where.id) continue;
              if (where.eventId && t.eventId !== where.eventId) continue;
              return { ...t };
            }
            return null;
          }),
        },
        sport: {
          findMany: jest.fn(
            async ({
              where,
            }: {
              where: { id?: { in?: string[] }; eventId?: string; deletedAt?: null };
            }) => {
              return Array.from(sports.values()).filter((s) => {
                if (s.eventId !== scopedEventId) return false;
                if (where.eventId && s.eventId !== where.eventId) return false;
                if (where.deletedAt === null && s.deletedAt !== null) return false;
                if (where.id?.in && !where.id.in.includes(s.id)) return false;
                return true;
              });
            },
          ),
        },
        scorekeeperAssignment: {
          findMany: jest.fn(
            async ({
              where,
              include,
            }: {
              where?: {
                eventId?: string;
                membershipId?: string;
                sportId?: { in?: string[] } | string;
              };
              include?: { sport?: unknown };
            }) => {
              return Array.from(assignments.values())
                .filter((a) => {
                  if (a.eventId !== scopedEventId) return false;
                  if (where?.membershipId && a.membershipId !== where.membershipId) return false;
                  if (where?.sportId) {
                    if (typeof where.sportId === 'string' && a.sportId !== where.sportId) {
                      return false;
                    }
                    if (
                      typeof where.sportId === 'object' &&
                      where.sportId.in &&
                      !where.sportId.in.includes(a.sportId)
                    ) {
                      return false;
                    }
                  }
                  return true;
                })
                .map((a) =>
                  include?.sport ? { ...a, sport: sports.get(a.sportId) ?? null } : { ...a },
                );
            },
          ),
          findFirst: jest.fn(
            async ({
              where,
            }: {
              where: { eventId?: string; membershipId?: string; sportId?: string };
            }) => {
              for (const a of assignments.values()) {
                if (a.eventId !== scopedEventId) continue;
                if (where.membershipId && a.membershipId !== where.membershipId) continue;
                if (where.sportId && a.sportId !== where.sportId) continue;
                return { ...a };
              }
              return null;
            },
          ),
          create: jest.fn(
            async ({
              data,
            }: {
              data: { eventId: string; membershipId: string; sportId: string };
            }) => {
              if (data.eventId !== scopedEventId) {
                throw new Error('RLS violation on scorekeeper_assignments insert');
              }
              const record: ScorekeeperAssignment = {
                id: generateUuidV7(),
                eventId: data.eventId,
                membershipId: data.membershipId,
                sportId: data.sportId,
                createdAt: new Date(),
              };
              assignments.set(record.id, record);
              return { ...record };
            },
          ),
          delete: jest.fn(async ({ where }: { where: { id: string } }) => {
            const existing = assignments.get(where.id);
            if (!existing || existing.eventId !== scopedEventId) {
              throw new Error('Assignment not found');
            }
            assignments.delete(where.id);
            return existing;
          }),
          deleteMany: jest.fn(
            async ({
              where,
            }: {
              where: {
                eventId?: string;
                membershipId?: string;
                sportId?: { in?: string[] };
              };
            }) => {
              let count = 0;
              for (const [id, a] of assignments.entries()) {
                if (a.eventId !== scopedEventId) continue;
                if (where.membershipId && a.membershipId !== where.membershipId) continue;
                if (where.sportId?.in && !where.sportId.in.includes(a.sportId)) continue;
                assignments.delete(id);
                count += 1;
              }
              return { count };
            },
          ),
        },
        auditLog: {
          create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
            if (data.eventId !== scopedEventId) {
              throw new Error('RLS violation on tenant audit_logs insert');
            }
            const entry = { id: generateUuidV7(), ...data };
            auditLogs.push(entry);
            return entry;
          }),
        },
      };
    };

    const platformDelegate = {
      event: {
        findUnique: jest.fn(async ({ where }: { where: { id?: string; slug?: string } }) => {
          for (const e of events.values()) {
            if (where.id && e.id === where.id) return { ...e };
            if (where.slug && e.slug.toLowerCase() === where.slug.toLowerCase()) return { ...e };
          }
          return null;
        }),
        findMany: jest.fn(async () => Array.from(events.values()).map((e) => ({ ...e }))),
      },
      user: {
        findFirst: jest.fn(async ({ where }: { where: Record<string, unknown> }) => {
          for (const u of users.values()) {
            if (matchesUserWhere(u, where)) return { ...u };
          }
          return null;
        }),
        findUnique: jest.fn(
          async ({ where }: { where: { id?: string; email?: string; username?: string } }) => {
            for (const u of users.values()) {
              if (where.id && u.id === where.id) return { ...u };
              if (where.email && u.email.toLowerCase() === where.email.toLowerCase()) {
                return { ...u };
              }
              if (where.username && u.username.toLowerCase() === where.username.toLowerCase()) {
                return { ...u };
              }
            }
            return null;
          },
        ),
        findMany: jest.fn(
          async ({
            where,
            skip = 0,
            take,
          }: {
            where?: Record<string, unknown>;
            skip?: number;
            take?: number;
          }) => {
            const matched = Array.from(users.values()).filter((u) => matchesUserWhere(u, where));
            const sliced = take !== undefined ? matched.slice(skip, skip + take) : matched;
            return sliced.map((u) => ({ ...u }));
          },
        ),
        count: jest.fn(async ({ where }: { where?: Record<string, unknown> }) => {
          return Array.from(users.values()).filter((u) => matchesUserWhere(u, where)).length;
        }),
        create: jest.fn(
          async ({
            data,
          }: {
            data: {
              username: string;
              email: string;
              fullName: string;
              passwordHash: string;
              isSuperAdmin?: boolean;
              isActive?: boolean;
              mustChangePassword?: boolean;
              passwordChangedAt?: Date | null;
            };
          }) => {
            const record: User = {
              id: generateUuidV7(),
              username: data.username,
              email: data.email,
              passwordHash: data.passwordHash,
              fullName: data.fullName,
              isSuperAdmin: data.isSuperAdmin ?? false,
              isActive: data.isActive ?? true,
              failedLoginCount: 0,
              lockedUntil: null,
              passwordChangedAt: data.passwordChangedAt ?? null,
              lastLoginAt: null,
              mustChangePassword: data.mustChangePassword ?? false,
              mfaSecret: null,
              mfaEnabled: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            users.set(record.id, record);
            return { ...record };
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
        updateMany: jest.fn(
          async ({
            where,
            data,
          }: {
            where: { userId?: string; revokedAt?: null };
            data: Partial<RefreshToken>;
          }) => {
            let count = 0;
            for (const [id, rt] of refreshTokens.entries()) {
              if (where.userId !== undefined && rt.userId !== where.userId) continue;
              if (where.revokedAt === null && rt.revokedAt !== null) continue;
              refreshTokens.set(id, { ...rt, ...data });
              count += 1;
            }
            return { count };
          },
        ),
      },
      auditLog: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const entry = { id: generateUuidV7(), ...data };
          auditLogs.push(entry);
          return entry;
        }),
      },
    };

    const mockPrisma = {
      platform: {
        ...platformDelegate,
        $transaction: jest.fn(async <T>(cb: (tx: typeof platformDelegate) => Promise<T>) =>
          cb(platformDelegate),
        ),
      },
      withTenant: jest.fn(
        async <T>(
          eventId: string,
          fn: (tx: ReturnType<typeof createTenantDelegate>) => Promise<T>,
        ) => fn(createTenantDelegate(eventId)),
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
              API_PORT: 4000,
              DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
              REDIS_URL: 'redis://localhost:6379/0',
              JWT_ACCESS_SECRET: 'users-http-test-access-secret-min-32-chars!!',
              JWT_ACCESS_EXPIRES_IN: '15m',
              JWT_REFRESH_SECRET: 'users-http-test-refresh-secret-min-32-chars!!',
              JWT_REFRESH_EXPIRES_IN: '7d',
              E_ID_JWT_SECRET: 'users-http-test-eid-secret-min-32-chars!!',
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
        TenantContextModule,
        UsersModule,
      ],
      controllers: [TestSportScopeController],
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
    oneTimeTokenService = moduleRef.get(OneTimeTokenService);
  });

  beforeEach(async () => {
    users.clear();
    events.clear();
    teams.clear();
    sports.clear();
    memberships.clear();
    assignments.clear();
    refreshTokens.clear();
    auditLogs.length = 0;
    redisStore.clear();

    const pwHash = await passwordService.hashPassword('Admin@Versport2026!');

    superAdmin = {
      id: generateUuidV7(),
      username: 'superadmin',
      email: 'superadmin@versport.local',
      passwordHash: pwHash,
      fullName: 'Platform Super Admin',
      isSuperAdmin: true,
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

    eventAdminA = {
      ...superAdmin,
      id: generateUuidV7(),
      username: 'eventadmin_a',
      email: 'admin.a@versport.local',
      fullName: 'Event Admin A',
      isSuperAdmin: false,
    };

    multiEventUser = {
      ...superAdmin,
      id: generateUuidV7(),
      username: 'multiuser_x',
      email: 'user.x@versport.local',
      fullName: 'Multi-Event Scorekeeper X',
      isSuperAdmin: false,
    };

    users.set(superAdmin.id, superAdmin);
    users.set(eventAdminA.id, eventAdminA);
    users.set(multiEventUser.id, multiEventUser);

    eventA = {
      id: generateUuidV7(),
      slug: 'event-a',
      institutionName: 'University A',
      name: 'Games A',
      description: null,
      teamLabel: 'คณะสี',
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
      approvedBy: superAdmin.id,
      approvedAt: new Date(),
      clonedFromEventId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    eventB = {
      ...eventA,
      id: generateUuidV7(),
      slug: 'event-b',
      institutionName: 'University B',
      name: 'Games B',
    };

    archivedEvent = {
      ...eventA,
      id: generateUuidV7(),
      slug: 'event-archived',
      institutionName: 'University C',
      name: 'Archived Games',
      status: EventStatus.archived,
    };

    events.set(eventA.id, eventA);
    events.set(eventB.id, eventB);
    events.set(archivedEvent.id, archivedEvent);

    teamA1 = {
      id: generateUuidV7(),
      eventId: eventA.id,
      name: 'Red Team A',
      shortName: 'RED',
      colorHex: '#DC2626',
      logoUrl: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    teamB1 = {
      ...teamA1,
      id: generateUuidV7(),
      eventId: eventB.id,
      name: 'Blue Team B',
      shortName: 'BLU',
    };

    teams.set(teamA1.id, teamA1);
    teams.set(teamB1.id, teamB1);

    sportA1 = {
      id: generateUuidV7(),
      eventId: eventA.id,
      name: 'Football',
      slug: 'football',
      sportCategory: 'team',
      competitionTrack: 'sport',
      iconUrl: null,
      coverImage: null,
      description: null,
      rulesContent: null,
      rulebookUrl: null,
      defaultVenueId: null,
      contactInfo: null,
      minAthletesPerTeam: 11,
      maxAthletesPerTeam: 23,
      defaultMatchDurationMin: 90,
      isActive: true,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    sportA2 = {
      ...sportA1,
      id: generateUuidV7(),
      name: 'Volleyball',
      slug: 'volleyball',
    };

    sportADeleted = {
      ...sportA1,
      id: generateUuidV7(),
      name: 'Deleted Sport',
      slug: 'deleted-sport',
      deletedAt: new Date(),
    };

    sportB1 = {
      ...sportA1,
      id: generateUuidV7(),
      eventId: eventB.id,
      name: 'Basketball B',
      slug: 'basketball-b',
    };

    sports.set(sportA1.id, sportA1);
    sports.set(sportA2.id, sportA2);
    sports.set(sportADeleted.id, sportADeleted);
    sports.set(sportB1.id, sportB1);

    eventAdminAMembership = {
      id: generateUuidV7(),
      eventId: eventA.id,
      userId: eventAdminA.id,
      role: EventRole.event_admin,
      teamId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    multiUserMembershipA = {
      id: generateUuidV7(),
      eventId: eventA.id,
      userId: multiEventUser.id,
      role: EventRole.scorekeeper,
      teamId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    multiUserMembershipB = {
      id: generateUuidV7(),
      eventId: eventB.id,
      userId: multiEventUser.id,
      role: EventRole.event_admin,
      teamId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memberships.set(eventAdminAMembership.id, eventAdminAMembership);
    memberships.set(multiUserMembershipA.id, multiUserMembershipA);
    memberships.set(multiUserMembershipB.id, multiUserMembershipB);

    // Event Admin A is also event_admin on the archived event for lifecycle testing
    const archivedAdminMembership: EventMembership = {
      id: generateUuidV7(),
      eventId: archivedEvent.id,
      userId: eventAdminA.id,
      role: EventRole.event_admin,
      teamId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memberships.set(archivedAdminMembership.id, archivedAdminMembership);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // ===========================================================================
  // 1. Self Account (PERM-ACC-01)
  // ===========================================================================

  it('allows authenticated users to view/update own profile and list active cross-event memberships (PERM-ACC-01)', async () => {
    const token = await loginAs('multiuser_x');

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(meRes.headers['cache-control']).toBe('private, no-store');
    expect(meRes.body.username).toBe('multiuser_x');
    expect(meRes.body.passwordHash).toBeUndefined();
    expect(meRes.body.mfaSecret).toBeUndefined();

    const patchRes = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Updated Scorekeeper X' })
      .expect(200);
    expect(patchRes.body.fullName).toBe('Updated Scorekeeper X');

    // Rejects privilege escalation on self-profile update (strict schema -> 422)
    await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Hacker', isSuperAdmin: true })
      .expect(422);

    const membershipsRes = await request(app.getHttpServer())
      .get('/api/v1/users/me/memberships')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(membershipsRes.body.items).toHaveLength(2);
    const slugs = membershipsRes.body.items.map((m: { eventSlug: string }) => m.eventSlug).sort();
    expect(slugs).toEqual(['event-a', 'event-b']);
  });

  // ===========================================================================
  // 2. Platform User Management (Super Admin — PERM-ACC-03, FR-13.1, AC-SEC-02)
  // ===========================================================================

  it('supports Super Admin platform user CRUD, activation flow, immediate suspension (AC-SEC-02), and last-admin guards', async () => {
    const saToken = await loginAs('superadmin');

    // 1. Create invited user without password -> inactive + 24h activation link
    const createInviteRes = await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'new_event_admin',
        email: 'new.ea@versport.local',
        fullName: 'New Event Admin',
      })
      .expect(201);

    expect(createInviteRes.body.user.isActive).toBe(false);
    expect(createInviteRes.body.user.mustChangePassword).toBe(true);
    expect(createInviteRes.body.activationEmailQueued).toBe(true);
    expect(createInviteRes.body.user.passwordHash).toBeUndefined();

    const newUserId = createInviteRes.body.user.id as string;

    // Duplicate email rejected with 409 CONFLICT_DUPLICATE
    const dupRes = await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'another_user',
        email: 'new.ea@versport.local',
        fullName: 'Duplicate Email',
      })
      .expect(409);
    expect(dupRes.body.error.code).toBe(ERROR_CODES.CONFLICT_DUPLICATE);

    // Resend activation for inactive user succeeds; password reset for inactive user -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${newUserId}/resend-activation`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${newUserId}/send-password-reset`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(409);

    // Activate via /auth/activate with real one-time token and log in
    const { token: activateToken } = await oneTimeTokenService.createActivationToken(
      newUserId,
      'new.ea@versport.local',
      'New Event Admin',
    );
    await request(app.getHttpServer())
      .post('/api/v1/auth/activate')
      .send({ token: activateToken, password: 'ActivatedPassword#2026!' })
      .expect(200);

    const newUserToken = await loginAs('new_event_admin', 'ActivatedPassword#2026!');

    // Active user can receive password reset link & list/detail works
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${newUserId}/send-password-reset`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);

    const listRes = await request(app.getHttpServer())
      .get('/api/v1/admin/users?search=new_event&isActive=true')
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);
    expect(listRes.body.items).toHaveLength(1);
    expect(listRes.body.meta.total).toBe(1);

    const detailRes = await request(app.getHttpServer())
      .get(`/api/v1/admin/users/${multiEventUser.id}`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);
    expect(detailRes.body.memberships).toHaveLength(2);

    // Update user fullName
    const updateRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${newUserId}`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ fullName: 'Renamed Event Admin' })
      .expect(200);
    expect(updateRes.body.fullName).toBe('Renamed Event Admin');

    // AC-SEC-02: Suspending user immediately invalidates unexpired Access Token
    const suspendRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${newUserId}/status`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isActive: false, reason: 'Policy violation' })
      .expect(200);
    expect(suspendRes.body.user.isActive).toBe(false);
    expect(suspendRes.body.revokedSessions).toBeGreaterThanOrEqual(1);

    const blockedRes = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${newUserToken}`)
      .expect(403);
    expect(blockedRes.body.error.code).toBe(AUTH_ERROR_CODES.ACCOUNT_SUSPENDED);

    // Reactivate, unlock, and force-revoke sessions
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${newUserId}/status`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isActive: true, reason: 'Reinstated' })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${newUserId}/unlock`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${newUserId}/revoke-sessions`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);

    // Super Admin cannot suspend or demote themselves (409 INVALID_STATE_TRANSITION)
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${superAdmin.id}/status`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isActive: false })
      .expect(409);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${superAdmin.id}`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isSuperAdmin: false })
      .expect(409);

    // Super Admin appoints event_admin for Event B via /admin/events/:eventId/memberships
    const appointRes = await request(app.getHttpServer())
      .post(`/api/v1/admin/events/${eventB.id}/memberships`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ userId: newUserId, role: EVENT_ROLES.EVENT_ADMIN })
      .expect(201);
    expect(appointRes.body.membership.role).toBe(EVENT_ROLES.EVENT_ADMIN);
    expect(appointRes.body.membership.eventId).toBe(eventB.id);
  });

  // ===========================================================================
  // 3. DEC-SEC-001 / AC-FR-33 / AC-SEC-05: Cross-Tenant Account Escalation Prevention
  // ===========================================================================

  it('blocks Event Admin A from mutating global credentials/status of multi-event User X, allowing only event_memberships.is_active in Event A (AC-FR-33, AC-SEC-05)', async () => {
    const eaAToken = await loginAs('eventadmin_a');
    const userXToken = await loginAs('multiuser_x');

    // 1. Event Admin A tries to access Platform Admin endpoints to suspend/edit User X -> 403
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${multiEventUser.id}/status`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ isActive: false })
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${multiEventUser.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ email: 'hijacked@evil.local' })
      .expect(403);

    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${multiEventUser.id}/send-password-reset`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(403);

    // 2. Event Admin A tries to smuggle global user credential fields via Event A membership PATCH -> 403 + Audit
    const smuggleRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ password: 'HijackedPassword#123!', isActive: false })
      .expect(403);
    expect(smuggleRes.body.error.code).toBe(ERROR_CODES.TENANT_ACCESS_DENIED);

    expect(
      auditLogs.some((log) => log.action === USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED),
    ).toBe(true);

    // 3. Event Admin A tries to promote User X to event_admin -> 403
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ role: EVENT_ROLES.EVENT_ADMIN })
      .expect(403);

    // 4. Event Admin A tries to access Event B's membership ID under /e/event-a -> 404 TENANT_ACCESS_DENIED
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${multiUserMembershipB.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ isActive: false })
      .expect(404);

    // 5. Event Admin A IS allowed to deactivate User X's membership in Event A ONLY
    const deactivateRes = await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(200);
    expect(deactivateRes.body.isActive).toBe(false);

    // Verify User X global account is STILL active and Event B membership is STILL active!
    expect(users.get(multiEventUser.id)?.isActive).toBe(true);
    expect(memberships.get(multiUserMembershipB.id)?.isActive).toBe(true);

    // Verify User X can STILL use Event B as Event Admin, while Event A rejects immediately (AC-SEC-02)
    await request(app.getHttpServer())
      .get('/api/v1/e/event-b/memberships')
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA1.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(403);
  });

  // ===========================================================================
  // 4. Event Admin Membership Invites, Exact Lookup Rate Limit, Body Tampering & Archived Event
  // ===========================================================================

  it('supports Event Admin exact lookup, new user invite (24h activation), team_manager scoping, body tampering guard, and archived read-only enforcement', async () => {
    const eaAToken = await loginAs('eventadmin_a');

    // Exact-match lookup finds multiuser_x and returns ONLY Event A memberships (never leaks Event B)
    const lookupRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships/lookup')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ email: 'user.x@versport.local' })
      .expect(200);

    expect(lookupRes.body.found).toBe(true);
    expect(lookupRes.body.user.existingMembershipsInEvent).toHaveLength(1);
    expect(lookupRes.body.user.existingMembershipsInEvent[0].membershipId).toBe(
      multiUserMembershipA.id,
    );

    // Invite brand-new Team Manager with Event A team -> creates inactive user + membership + activation email
    const inviteRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        createUser: {
          username: 'tm_red_a',
          email: 'tm.red@versport.local',
          fullName: 'Red Team Manager',
        },
        role: EVENT_ROLES.TEAM_MANAGER,
        teamId: teamA1.id,
      })
      .expect(201);

    expect(inviteRes.body.userCreated).toBe(true);
    expect(inviteRes.body.activationEmailQueued).toBe(true);
    expect(inviteRes.body.membership.user.isActive).toBe(false);
    expect(inviteRes.body.membership.team.id).toBe(teamA1.id);

    // Cross-tenant teamId (teamB1 in Event A) -> 403 TENANT_ACCESS_DENIED and does NOT create orphan user!
    const usersBefore = users.size;
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        createUser: {
          username: 'orphan_check',
          email: 'orphan@versport.local',
          fullName: 'Should Not Exist',
        },
        role: EVENT_ROLES.TEAM_MANAGER,
        teamId: teamB1.id,
      })
      .expect(403);
    expect(users.size).toBe(usersBefore);

    // team_manager without teamId -> 422 VALIDATION_FAILED
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        userId: multiEventUser.id,
        role: EVENT_ROLES.TEAM_MANAGER,
      })
      .expect(422);

    // Event Admin cannot appoint event_admin -> 403
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        userId: multiEventUser.id,
        role: EVENT_ROLES.EVENT_ADMIN,
      })
      .expect(403);

    // Body event_id tampering under /e/event-a -> 403 TENANT_ACCESS_DENIED (SRS-IF-API-01)
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        eventId: eventB.id,
        userId: multiEventUser.id,
        role: EVENT_ROLES.SCOREKEEPER,
      })
      .expect(403);

    // Archived event allows GET reads, blocks POST/PATCH/DELETE with 409 (AC-BR-05)
    await request(app.getHttpServer())
      .get('/api/v1/e/event-archived/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/v1/e/event-archived/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        userId: multiEventUser.id,
        role: EVENT_ROLES.SCOREKEEPER,
      })
      .expect(409);

    // Anti-enumeration rate limit on lookup endpoint -> 429 after LOOKUP_MAX_ATTEMPTS
    for (let i = 1; i < USER_LIMITS.LOOKUP_MAX_ATTEMPTS; i += 1) {
      await request(app.getHttpServer())
        .post('/api/v1/e/event-a/memberships/lookup')
        .set('Authorization', `Bearer ${eaAToken}`)
        .send({ username: `probe_${i}` })
        .expect(200);
    }

    const rateLimitedRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships/lookup')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ username: 'probe_over_limit' })
      .expect(429);
    expect(rateLimitedRes.body.error.code).toBe(AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED);
  });

  // ===========================================================================
  // 5. FR-13.3 / AC-FR-35: Scorekeeper Sport Assignment & Layer 4 Enforcement
  // ===========================================================================

  it('assigns, replaces, and revokes scorekeeper sports and immediately enforces Layer 4 SportScopeGuard (FR-13.3, AC-FR-35)', async () => {
    const eaAToken = await loginAs('eventadmin_a');
    const userXToken = await loginAs('multiuser_x');

    // Before assignment, Scorekeeper X is rejected on both Sport A1 and Sport A2 (403)
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA1.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(403);

    // 1. Assign Sport A1 to Scorekeeper X
    const assignRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportA1.id })
      .expect(201);
    expect(assignRes.body.items).toHaveLength(1);
    expect(assignRes.body.items[0].sportId).toBe(sportA1.id);

    // AC-FR-35: Scorekeeper X allowed on assigned Sport A1 (200), rejected on unassigned Sport A2 (403)
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA1.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA2.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(403);

    // Duplicate sport assignment -> 409 CONFLICT_DUPLICATE
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportA1.id })
      .expect(409);

    // Cross-tenant sport (Event B) or soft-deleted sport -> 403 TENANT_ACCESS_DENIED
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportB1.id })
      .expect(403);

    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportADeleted.id })
      .expect(403);

    // Assigning sports to non-scorekeeper (event_admin) -> 422 VALIDATION_FAILED
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${eventAdminAMembership.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportA1.id })
      .expect(422);

    // 2. Replace sports atomically (PUT): switch from [sportA1] -> [sportA2]
    const replaceRes = await request(app.getHttpServer())
      .put(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportIds: [sportA2.id] })
      .expect(200);
    expect(replaceRes.body.items).toHaveLength(1);
    expect(replaceRes.body.items[0].sportId).toBe(sportA2.id);

    // Immediately reflected in Layer 4 SportScopeGuard!
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA1.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA2.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(200);

    // 3. List assigned sports
    const listSportsRes = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(200);
    expect(listSportsRes.body.items).toHaveLength(1);

    // 4. Revoke sport A2 -> immediately blocked on Sport A2
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports/${sportA2.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/test-sport-scope/${sportA2.id}`)
      .set('Authorization', `Bearer ${userXToken}`)
      .expect(403);

    // Changing membership role from scorekeeper -> team_manager clears assignments cleanly
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportId: sportA1.id })
      .expect(201);

    const roleChangeRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${multiUserMembershipA.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ role: EVENT_ROLES.TEAM_MANAGER, teamId: teamA1.id })
      .expect(200);
    expect(roleChangeRes.body.role).toBe(EVENT_ROLES.TEAM_MANAGER);
    expect(roleChangeRes.body.assignedSports).toHaveLength(0);
  });

  // ===========================================================================
  // 6. Comprehensive Edge Cases: Platform Event Memberships, Filters, Validation & 404s
  // ===========================================================================

  it('covers Platform Event Memberships CRUD, direct password user creation, filters, validation errors, and 404 handling', async () => {
    const saToken = await loginAs('superadmin');
    const eaAToken = await loginAs('eventadmin_a');
    const missingUuid = generateUuidV7();

    // 1. Direct password user creation + duplicate username + validation errors
    const directRes = await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'direct_admin_2',
        email: 'direct2@versport.local',
        fullName: 'Second Super Admin',
        password: 'DirectPassword#2026!',
        isSuperAdmin: true,
        isActive: true,
        mustChangePassword: false,
      })
      .expect(201);
    expect(directRes.body.user.isActive).toBe(true);
    expect(directRes.body.activationEmailQueued).toBe(false);
    const secondSaId = directRes.body.user.id as string;

    // Duplicate username -> 409
    await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'direct_admin_2',
        email: 'unique@versport.local',
        fullName: 'Dup Username',
      })
      .expect(409);

    // isActive=true without password -> 422
    await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'invalid_active',
        email: 'invalid.active@versport.local',
        fullName: 'Invalid Active',
        isActive: true,
      })
      .expect(422);

    // Demoting another super admin succeeds when > 1 active super admin exists, then suspending last fails
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${secondSaId}`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        isSuperAdmin: false,
        username: 'demoted_admin_2',
        email: 'demoted2@versport.local',
        mustChangePassword: true,
      })
      .expect(200);

    // Resend activation on already-active user -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${secondSaId}/resend-activation`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(409);

    // List users with boolean query filters
    const filteredUsersRes = await request(app.getHttpServer())
      .get('/api/v1/admin/users?isSuperAdmin=true&isActive=true&mustChangePassword=false')
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);
    expect(filteredUsersRes.body.items).toHaveLength(1);

    // 404s on non-existent platform user
    await request(app.getHttpServer())
      .get(`/api/v1/admin/users/${missingUuid}`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${missingUuid}`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ fullName: 'Ghost' })
      .expect(404);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${missingUuid}/status`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isActive: false })
      .expect(404);
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${missingUuid}/unlock`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${missingUuid}/resend-activation`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${missingUuid}/send-password-reset`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);
    await request(app.getHttpServer())
      .post(`/api/v1/admin/users/${missingUuid}/revoke-sessions`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);

    // 2. Platform Event Memberships endpoints (GET, POST, PATCH, DELETE + 404 unknown event)
    await request(app.getHttpServer())
      .get(`/api/v1/admin/events/${missingUuid}/memberships`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(404);

    const saListRes = await request(app.getHttpServer())
      .get(
        `/api/v1/admin/events/${eventA.id}/memberships?role=scorekeeper&isActive=true&search=multiuser`,
      )
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);
    expect(saListRes.body.items).toHaveLength(1);

    const saAppointRes = await request(app.getHttpServer())
      .post(`/api/v1/admin/events/${eventA.id}/memberships`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({
        username: 'demoted_admin_2',
        role: EVENT_ROLES.SCOREKEEPER,
        sportIds: [sportA1.id],
      })
      .expect(201);
    const appointedId = saAppointRes.body.membership.id as string;
    expect(saAppointRes.body.membership.assignedSports).toHaveLength(1);

    // Duplicate membership -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/admin/events/${eventA.id}/memberships`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ email: 'demoted2@versport.local', role: EVENT_ROLES.SCOREKEEPER })
      .expect(409);

    // Super Admin updates and deactivates then reactivates membership
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/events/${eventA.id}/memberships/${appointedId}`)
      .set('Authorization', `Bearer ${saToken}`)
      .expect(200);

    const reactivatedRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventA.id}/memberships/${appointedId}`)
      .set('Authorization', `Bearer ${saToken}`)
      .send({ isActive: true, reason: 'Back on duty' })
      .expect(200);
    expect(reactivatedRes.body.isActive).toBe(true);

    // 3. Event Admin membership detail, validation, and security edge cases
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/memberships/${appointedId}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/memberships/${missingUuid}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(404);

    // Event Admin cannot modify an event_admin membership -> 403
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${eventAdminAMembership.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ isActive: false })
      .expect(403);

    // Event Admin cannot smuggle password on POST link -> 403
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        userId: secondSaId,
        role: EVENT_ROLES.SCOREKEEPER,
        password: 'IllegalPassword#123!',
      })
      .expect(403);

    // Non-scorekeeper sport list / replace / revoke -> 422, missing membership -> 404, missing assignment -> 404
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/memberships/${eventAdminAMembership.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(422);
    await request(app.getHttpServer())
      .put(`/api/v1/e/event-a/memberships/${eventAdminAMembership.id}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ sportIds: [sportA1.id] })
      .expect(422);
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/memberships/${eventAdminAMembership.id}/sports/${sportA1.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(422);
    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/memberships/${missingUuid}/sports`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(404);
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/memberships/${appointedId}/sports/${sportA2.id}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .expect(404);

    // Team manager without teamId on PATCH or non-team_manager with teamId -> 422
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${appointedId}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ role: EVENT_ROLES.TEAM_MANAGER })
      .expect(422);
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/memberships/${appointedId}`)
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ teamId: teamA1.id })
      .expect(422);

    // Lookup unknown user returns { found: false }
    const notFoundLookup = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships/lookup')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ email: 'nobody@versport.local' })
      .expect(200);
    expect(notFoundLookup.body).toEqual({ found: false });

    // Create membership with unknown userId -> 404; duplicate createUser username/email -> 409
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({ userId: missingUuid, role: EVENT_ROLES.SCOREKEEPER })
      .expect(404);
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        createUser: { username: 'superadmin', email: 'fresh@versport.local', fullName: 'Dup' },
        role: EVENT_ROLES.SCOREKEEPER,
      })
      .expect(409);
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/memberships')
      .set('Authorization', `Bearer ${eaAToken}`)
      .send({
        createUser: { username: 'fresh_user', email: 'superadmin@versport.local', fullName: 'Dup' },
        role: EVENT_ROLES.SCOREKEEPER,
      })
      .expect(409);
  });
});
