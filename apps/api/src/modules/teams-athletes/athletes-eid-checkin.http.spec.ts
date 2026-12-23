import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  DivisionFormat,
  EntryAthleteStatus,
  EntryStatus,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchStatus,
  ResultStatus,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Athlete,
  type Division,
  type Entry,
  type EntryAthlete,
  type Event,
  type EventMembership,
  type Match,
  type MatchEntry,
  type MatchRoster,
  type Sport,
  type Team,
  type User,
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
import { QueueProducerService } from '../../infrastructure/queue/queue-producer.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { FileValidationService } from '../../infrastructure/storage/file-validation.service';
import { StorageModule } from '../../infrastructure/storage/storage.module';
import { StorageService } from '../../infrastructure/storage/storage.service';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import type { JwtAccessPayload } from '../auth/interfaces/auth.interfaces';
import { EntriesModule } from '../entries/entries.module';
import { MatchesScoringModule } from '../matches-scoring/matches-scoring.module';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { EidJwtService } from './services/eid-jwt.service';
import { TeamsAthletesModule } from './teams-athletes.module';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Sprint 2.1 HTTP Integration — Athletes, E-ID Signed JWT, Entry Athletes Quota & QR Check-in', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let eidJwtService: EidJwtService;
  let enqueueMediaSpy: jest.Mock;
  let queryRawSpy: jest.Mock;

  const eventAId = generateUuidV7();
  const eventBId = generateUuidV7();
  const adminAId = generateUuidV7();
  const superAdminId = generateUuidV7();
  const tmTeamAId = generateUuidV7();
  const tmTeamBId = generateUuidV7();
  const scorekeeperFootId = generateUuidV7();
  const scorekeeperOtherId = generateUuidV7();

  const teamAId = generateUuidV7();
  const teamBId = generateUuidV7();
  const sportTeamId = generateUuidV7();
  const sportIndivId = generateUuidV7();
  const sportOtherId = generateUuidV7();
  const divTeamId = generateUuidV7();
  const divIndivId = generateUuidV7();

  let eventA: Event;
  let teams: Team[];
  let athletes: Athlete[];
  let entries: Entry[];
  let entryAthletes: EntryAthlete[];
  let matches: Match[];
  let matchEntries: MatchEntry[];
  let matchRosters: MatchRoster[];
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;

  beforeAll(async () => {
    const now = new Date();
    teams = [
      {
        id: teamAId,
        eventId: eventAId,
        name: 'Faculty of Science',
        shortName: 'SCI',
        colorHex: '#2563EB',
        logoUrl: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: teamBId,
        eventId: eventAId,
        name: 'Faculty of Engineering',
        shortName: 'ENG',
        colorHex: '#DC2626',
        logoUrl: null,
        createdAt: now,
        updatedAt: now,
      },
    ];
    athletes = [];
    entries = [];
    entryAthletes = [];
    matches = [];
    matchEntries = [];
    matchRosters = [];
    auditLogs = [];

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
      [adminAId, makeUser(adminAId, 'admin-a')],
      [superAdminId, makeUser(superAdminId, 'superadmin', true)],
      [tmTeamAId, makeUser(tmTeamAId, 'tm-team-a')],
      [tmTeamBId, makeUser(tmTeamBId, 'tm-team-b')],
      [scorekeeperFootId, makeUser(scorekeeperFootId, 'sk-football')],
      [scorekeeperOtherId, makeUser(scorekeeperOtherId, 'sk-other')],
    ]);

    eventA = {
      id: eventAId,
      slug: 'event-a',
      institutionName: 'Silpakorn University',
      name: 'SU Games 2026',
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
      registrationOpenAt: new Date(Date.now() - 3600_000),
      registrationCloseAt: new Date(Date.now() + 3600_000),
      timezone: 'Asia/Bangkok',
      approvedBy: null,
      approvedAt: null,
      clonedFromEventId: null,
      createdAt: now,
      updatedAt: now,
    };

    const sportsById = new Map<string, Sport>([
      [
        sportTeamId,
        {
          id: sportTeamId,
          eventId: eventAId,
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
          minAthletesPerTeam: 1,
          maxAthletesPerTeam: 2, // Tight quota for deterministic testing
          defaultMatchDurationMin: 40,
          isActive: true,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        sportIndivId,
        {
          id: sportIndivId,
          eventId: eventAId,
          name: 'Badminton Singles',
          slug: 'badminton-singles',
          sportCategory: SportCategory.individual,
          competitionTrack: 'sport',
          iconUrl: null,
          coverImage: null,
          description: null,
          rulesContent: null,
          rulebookUrl: null,
          defaultVenueId: null,
          contactInfo: null,
          minAthletesPerTeam: 1,
          maxAthletesPerTeam: 1,
          defaultMatchDurationMin: 30,
          isActive: true,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    const divisionsById = new Map<string, Division>([
      [
        divTeamId,
        {
          id: divTeamId,
          eventId: eventAId,
          sportId: sportTeamId,
          name: 'Men Futsal',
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
      [
        divIndivId,
        {
          id: divIndivId,
          eventId: eventAId,
          sportId: sportIndivId,
          name: 'Men Singles',
          format: DivisionFormat.knockout,
          thirdPlaceRule: ThirdPlaceRule.single,
          scoreType: ScoreType.sets,
          tieBreakerRules: { schema_version: 1, criteria: ['points'] },
          scoringConfig: null,
          qualificationConfig: null,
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
        eventId: eventAId,
        userId: adminAId,
        role: EventRole.event_admin,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId: eventAId,
        userId: tmTeamAId,
        role: EventRole.team_manager,
        teamId: teamAId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId: eventAId,
        userId: tmTeamBId,
        role: EventRole.team_manager,
        teamId: teamBId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId: eventAId,
        userId: scorekeeperFootId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [{ sportId: sportTeamId }],
      },
      {
        id: generateUuidV7(),
        eventId: eventAId,
        userId: scorekeeperOtherId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [{ sportId: sportOtherId }],
      },
    ];

    queryRawSpy = jest.fn().mockResolvedValue([{ id: 'locked' }]);

    const attachTeam = (athlete: Athlete) => ({
      ...athlete,
      team: teams.find((t) => t.id === athlete.teamId) ?? { id: athlete.teamId, name: 'Unknown' },
    });

    const txMock = {
      $queryRaw: queryRawSpy,
      eventMembership: {
        findMany: jest.fn(({ where }: { where: { eventId: string; userId: string } }) =>
          Promise.resolve(
            memberships.filter(
              (m) => m.eventId === where.eventId && m.userId === where.userId && m.isActive,
            ),
          ),
        ),
      },
      sport: {
        findFirst: jest.fn(({ where }: { where: { id?: string; eventId: string } }) => {
          const found = where.id ? sportsById.get(where.id) : null;
          return Promise.resolve(found && found.eventId === where.eventId ? found : null);
        }),
      },
      division: {
        findFirst: jest.fn(({ where }: { where: { id?: string; eventId: string } }) => {
          const found = where.id ? divisionsById.get(where.id) : null;
          return Promise.resolve(found && found.eventId === where.eventId ? found : null);
        }),
      },
      team: {
        findFirst: jest.fn(({ where }: { where: { id?: string; eventId: string } }) =>
          Promise.resolve(
            teams.find((t) => t.eventId === where.eventId && (!where.id || t.id === where.id)) ??
              null,
          ),
        ),
      },
      athlete: {
        findMany: jest.fn(
          ({
            where,
            skip = 0,
            take = 20,
          }: {
            where: {
              eventId: string;
              teamId?: string;
              isVerified?: boolean;
              id?: { in: string[] };
              studentCode?: { in: string[] };
              OR?: Array<Record<string, { contains: string }>>;
            };
            skip?: number;
            take?: number;
          }) => {
            const filtered = athletes.filter((a) => {
              if (a.eventId !== where.eventId) return false;
              if (where.teamId && a.teamId !== where.teamId) return false;
              if (where.isVerified !== undefined && a.isVerified !== where.isVerified) return false;
              if (where.id?.in && !where.id.in.includes(a.id)) return false;
              if (where.studentCode?.in && !where.studentCode.in.includes(a.studentCode))
                return false;
              if (where.OR && where.OR.length > 0) {
                const term = where.OR[0]?.fullName?.contains?.toLowerCase() ?? '';
                if (
                  !a.fullName.toLowerCase().includes(term) &&
                  !a.studentCode.toLowerCase().includes(term)
                ) {
                  return false;
                }
              }
              return true;
            });
            return Promise.resolve(filtered.slice(skip, skip + take).map(attachTeam));
          },
        ),
        count: jest.fn(
          ({ where }: { where: { eventId: string; teamId?: string; isVerified?: boolean } }) =>
            Promise.resolve(
              athletes.filter((a) => {
                if (a.eventId !== where.eventId) return false;
                if (where.teamId && a.teamId !== where.teamId) return false;
                if (where.isVerified !== undefined && a.isVerified !== where.isVerified)
                  return false;
                return true;
              }).length,
            ),
        ),
        findFirst: jest.fn(
          ({
            where,
          }: {
            where: {
              id?: string | { not: string };
              eventId: string;
              teamId?: string;
              studentCode?: string;
            };
          }) => {
            const found = athletes.find((a) => {
              if (a.eventId !== where.eventId) return false;
              if (where.teamId && a.teamId !== where.teamId) return false;
              if (where.studentCode && a.studentCode !== where.studentCode) return false;
              if (typeof where.id === 'string' && a.id !== where.id) return false;
              if (typeof where.id === 'object' && where.id?.not && a.id === where.id.not)
                return false;
              return true;
            });
            return Promise.resolve(found ? attachTeam(found) : null);
          },
        ),
        create: jest.fn(({ data }: { data: Partial<Athlete> }) => {
          const ts = new Date();
          const row: Athlete = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            teamId: data.teamId!,
            identifierType: data.identifierType ?? 'student_code',
            studentCode: data.studentCode!,
            fullName: data.fullName!,
            photoUrl: data.photoUrl ?? null,
            eIdQrToken: data.eIdQrToken!,
            isVerified: data.isVerified ?? false,
            rejectionReason: data.rejectionReason ?? null,
            consentAt: data.consentAt ?? ts,
            anonymizedAt: null,
            createdAt: ts,
            updatedAt: ts,
          };
          athletes.push(row);
          return Promise.resolve(attachTeam(row));
        }),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<Athlete> }) => {
          const idx = athletes.findIndex((a) => a.id === where.id);
          const current = athletes[idx];
          if (!current) throw new Error('Athlete not found');
          const updated: Athlete = { ...current, ...data, updatedAt: new Date() };
          athletes[idx] = updated;
          return Promise.resolve(attachTeam(updated));
        }),
      },
      entry: {
        findMany: jest.fn(({ where }: { where: { eventId: string; divisionId: string } }) =>
          Promise.resolve(
            entries
              .filter((e) => e.eventId === where.eventId && e.divisionId === where.divisionId)
              .map((e) => ({ ...e, team: teams.find((t) => t.id === e.teamId) })),
          ),
        ),
        count: jest.fn(
          ({ where }: { where: { eventId: string; divisionId: string; status?: EntryStatus } }) =>
            Promise.resolve(
              entries.filter(
                (e) =>
                  e.eventId === where.eventId &&
                  e.divisionId === where.divisionId &&
                  (!where.status || e.status === where.status),
              ).length,
            ),
        ),
        findFirst: jest.fn(
          ({
            where,
          }: {
            where: {
              id?: string;
              eventId: string;
              divisionId?: string;
              teamId?: string;
              athleteId?: string;
              seedNumber?: number;
            };
          }) => {
            const found = entries.find((e) => {
              if (e.eventId !== where.eventId) return false;
              if (where.id && e.id !== where.id) return false;
              if (where.divisionId && e.divisionId !== where.divisionId) return false;
              if (where.teamId && e.teamId !== where.teamId) return false;
              if (where.athleteId && e.athleteId !== where.athleteId) return false;
              if (where.seedNumber !== undefined && e.seedNumber !== where.seedNumber) return false;
              return true;
            });
            return Promise.resolve(
              found ? { ...found, team: teams.find((t) => t.id === found.teamId) } : null,
            );
          },
        ),
        create: jest.fn(({ data }: { data: Partial<Entry> }) => {
          const ts = new Date();
          const row: Entry = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            divisionId: data.divisionId!,
            teamId: data.teamId!,
            athleteId: data.athleteId ?? null,
            groupName: data.groupName ?? null,
            seedNumber: data.seedNumber ?? null,
            status: data.status ?? EntryStatus.active,
            createdAt: ts,
            updatedAt: ts,
          };
          entries.push(row);
          return Promise.resolve({ ...row, team: teams.find((t) => t.id === row.teamId) });
        }),
      },
      entryAthlete: {
        findMany: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              entryId?: string | { in: string[] };
              status?: EntryAthleteStatus;
            };
          }) =>
            Promise.resolve(
              entryAthletes
                .filter((ea) => {
                  if (ea.eventId !== where.eventId) return false;
                  if (typeof where.entryId === 'string' && ea.entryId !== where.entryId)
                    return false;
                  if (
                    typeof where.entryId === 'object' &&
                    where.entryId?.in &&
                    !where.entryId.in.includes(ea.entryId)
                  ) {
                    return false;
                  }
                  if (where.status && ea.status !== where.status) return false;
                  return true;
                })
                .map((ea) => ({
                  ...ea,
                  athlete: athletes.find((a) => a.id === ea.athleteId),
                })),
            ),
        ),
        findFirst: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              entryId?: string | { in: string[] };
              athleteId?: string;
              status?: EntryAthleteStatus;
            };
          }) => {
            const found = entryAthletes.find((ea) => {
              if (ea.eventId !== where.eventId) return false;
              if (typeof where.entryId === 'string' && ea.entryId !== where.entryId) return false;
              if (
                typeof where.entryId === 'object' &&
                where.entryId?.in &&
                !where.entryId.in.includes(ea.entryId)
              ) {
                return false;
              }
              if (where.athleteId && ea.athleteId !== where.athleteId) return false;
              if (where.status && ea.status !== where.status) return false;
              return true;
            });
            return Promise.resolve(
              found ? { ...found, athlete: athletes.find((a) => a.id === found.athleteId) } : null,
            );
          },
        ),
        count: jest.fn(
          ({
            where,
          }: {
            where: { eventId: string; entryId: string; status?: EntryAthleteStatus };
          }) =>
            Promise.resolve(
              entryAthletes.filter(
                (ea) =>
                  ea.eventId === where.eventId &&
                  ea.entryId === where.entryId &&
                  (!where.status || ea.status === where.status),
              ).length,
            ),
        ),
        create: jest.fn(({ data }: { data: Partial<EntryAthlete> }) => {
          const row: EntryAthlete = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            entryId: data.entryId!,
            athleteId: data.athleteId!,
            roleInEntry: data.roleInEntry ?? null,
            status: data.status ?? EntryAthleteStatus.active,
            createdAt: new Date(),
          };
          entryAthletes.push(row);
          return Promise.resolve({
            ...row,
            athlete: athletes.find((a) => a.id === row.athleteId),
          });
        }),
        update: jest.fn(
          ({ where, data }: { where: { id: string }; data: Partial<EntryAthlete> }) => {
            const idx = entryAthletes.findIndex((ea) => ea.id === where.id);
            const current = entryAthletes[idx];
            if (!current) throw new Error('EntryAthlete not found');
            const updated: EntryAthlete = { ...current, ...data };
            entryAthletes[idx] = updated;
            return Promise.resolve({
              ...updated,
              athlete: athletes.find((a) => a.id === updated.athleteId),
            });
          },
        ),
        delete: jest.fn(({ where }: { where: { id: string } }) => {
          const idx = entryAthletes.findIndex((ea) => ea.id === where.id);
          if (idx >= 0) entryAthletes.splice(idx, 1);
          return Promise.resolve(null);
        }),
      },
      match: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) => {
          const m = matches.find((row) => row.id === where.id && row.eventId === where.eventId);
          if (!m) return Promise.resolve(null);
          const division = divisionsById.get(m.divisionId)!;
          const mEntries = matchEntries
            .filter((me) => me.matchId === m.id)
            .map((me) => {
              const e = entries.find((entry) => entry.id === me.entryId)!;
              const t = teams.find((team) => team.id === e.teamId)!;
              return {
                entryId: me.entryId,
                slot: me.slot,
                entry: { id: e.id, teamId: e.teamId, team: { id: t.id, name: t.name } },
              };
            });
          return Promise.resolve({
            ...m,
            division: { sportId: division.sportId },
            matchEntries: mEntries,
          });
        }),
      },
      matchRoster: {
        findMany: jest.fn(({ where }: { where: { eventId: string; matchId: string } }) =>
          Promise.resolve(
            matchRosters.filter((r) => r.eventId === where.eventId && r.matchId === where.matchId),
          ),
        ),
        findFirst: jest.fn(
          ({ where }: { where: { eventId: string; matchId: string; athleteId: string } }) =>
            Promise.resolve(
              matchRosters.find(
                (r) =>
                  r.eventId === where.eventId &&
                  r.matchId === where.matchId &&
                  r.athleteId === where.athleteId,
              ) ?? null,
            ),
        ),
        count: jest.fn(
          ({ where }: { where: { eventId: string; entryId?: string; athleteId?: string } }) =>
            Promise.resolve(
              matchRosters.filter(
                (r) =>
                  r.eventId === where.eventId &&
                  (!where.entryId || r.entryId === where.entryId) &&
                  (!where.athleteId || r.athleteId === where.athleteId),
              ).length,
            ),
        ),
        create: jest.fn(({ data }: { data: Partial<MatchRoster> }) => {
          const row: MatchRoster = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            matchId: data.matchId!,
            athleteId: data.athleteId!,
            entryId: data.entryId!,
            checkedInAt: data.checkedInAt ?? new Date(),
            checkedInBy: data.checkedInBy ?? null,
            createdAt: new Date(),
          };
          matchRosters.push(row);
          return Promise.resolve(row);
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
            if (where.slug === eventA.slug || where.id === eventA.id) {
              return Promise.resolve(eventA);
            }
            return Promise.resolve(null);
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
      getJson: jest.fn().mockResolvedValue(null),
      setJson: jest.fn().mockResolvedValue(undefined),
    };

    enqueueMediaSpy = jest.fn().mockResolvedValue('job-photo-1');
    const storageMock = {
      uploadWithRollback: jest.fn(
        async (
          input: { eventId: string; visibility: string },
          persist: (u: {
            bucket: string;
            key: string;
            publicUrl: string | null;
            mimeType: string;
            sizeBytes: number;
          }) => Promise<unknown>,
        ) =>
          persist({
            bucket: input.visibility === 'private' ? 'versport-private' : 'versport-public',
            key: `events/${input.eventId}/athletes/photos/photo.png`,
            publicUrl: null,
            mimeType: 'image/png',
            sizeBytes: VALID_PNG.length,
          }),
      ),
      getPresignedDownloadUrl: jest.fn(
        async (key: string, bucket: string, ttl: number) =>
          `https://signed.versport.local/${bucket}/${key}?ttl=${ttl}`,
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
              E_ID_JWT_EXPIRES_IN: '30d',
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
        EntriesModule,
        MatchesScoringModule,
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
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    jwtService = moduleRef.get(JwtService);
    eidJwtService = moduleRef.get(EidJwtService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  async function signAccessToken(userId: string): Promise<string> {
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

  let athleteA1Id: string;
  let athleteA2Id: string;
  let athleteA3Id: string;
  let athleteB1Id: string;
  let athleteA1InitialEid: string;
  let athleteA1ReissuedEid: string;
  let teamAEntryId: string;
  let teamBEntryId: string;
  let match1Id: string;

  describe('1. Athlete Registration, PDPA Consent, Window Guard & TeamScopeGuard', () => {
    it('rejects registration without explicit PDPA consentAccepted=true (422)', async () => {
      const token = await signAccessToken(tmTeamAId);
      const res = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          studentCode: '660710001',
          fullName: 'Somchai Jaidee',
          consentAccepted: false,
        })
        .expect(422);

      expect(res.body.error.code).toBe(ERROR_CODES.VALIDATION_FAILED);
    });

    it('enforces TeamScopeGuard: Team Manager A cannot access Team B athletes (403)', async () => {
      const token = await signAccessToken(tmTeamAId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamBId}/athletes`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          studentCode: '660719999',
          fullName: 'Cross Team Attempt',
          consentAccepted: true,
        })
        .expect(403);

      await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/teams/${teamBId}/athletes`)
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('blocks Team Manager when registration window is closed (403) while Event Admin succeeds', async () => {
      const prevClose = eventA.registrationCloseAt;
      eventA.registrationCloseAt = new Date(Date.now() - 60_000);

      const tmToken = await signAccessToken(tmTeamAId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${tmToken}`)
        .send({
          studentCode: '660710001',
          fullName: 'Late Athlete',
          consentAccepted: true,
        })
        .expect(403);

      const adminToken = await signAccessToken(adminAId);
      const adminRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          studentCode: '660710001',
          fullName: 'Somchai Jaidee',
          consentAccepted: true,
        })
        .expect(201);

      athleteA1Id = adminRes.body.id;
      expect(adminRes.body.isVerified).toBe(false);
      expect(adminRes.body.hasActiveEid).toBe(false);
      expect(adminRes.body.consentAt).toBeTruthy();

      eventA.registrationCloseAt = prevClose;
    });

    it('allows Team Manager to register athletes when window is open & enforces BR-005 duplicate studentCode across teams (409)', async () => {
      const tmAToken = await signAccessToken(tmTeamAId);
      const tmBToken = await signAccessToken(tmTeamBId);

      // Same team duplicate -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({
          studentCode: '660710001',
          fullName: 'Duplicate Same Team',
          consentAccepted: true,
        })
        .expect(409);

      // Cross-team duplicate studentCode in same event -> 409 (BR-005)
      const crossDup = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamBId}/athletes`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .send({
          studentCode: '660710001',
          fullName: 'Duplicate Other Team',
          consentAccepted: true,
        })
        .expect(409);
      expect(crossDup.body.error.message).toContain('BR-005');

      // Register valid athletes A2, A3 and B1
      const a2 = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ studentCode: '660710002', fullName: 'Suda Rakdee', consentAccepted: true })
        .expect(201);
      athleteA2Id = a2.body.id;

      const a3 = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ studentCode: '660710003', fullName: 'Narin Sukjai', consentAccepted: true })
        .expect(201);
      athleteA3Id = a3.body.id;

      const b1 = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamBId}/athletes`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .send({ studentCode: '660720001', fullName: 'Wichai Eng', consentAccepted: true })
        .expect(201);
      athleteB1Id = b1.body.id;

      // SuperAdmin can list Team A athletes via TeamScopeGuard
      const superToken = await signAccessToken(superAdminId);
      const listRes = await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/teams/${teamAId}/athletes?search=Somchai`)
        .set('Authorization', `Bearer ${superToken}`)
        .expect(200);
      expect(listRes.body.items).toHaveLength(1);
    });

    it('uploads athlete photo to private bucket, queues WebP compression, and returns short-lived signed URL', async () => {
      const tmAToken = await signAccessToken(tmTeamAId);
      const res = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes/${athleteA1Id}/photo`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .attach('file', VALID_PNG, 'id-card.png')
        .expect(200);

      expect(res.body.photoKey).toContain('athletes/photos/');
      expect(res.body.photoSignedUrl).toContain('/private/');
      expect(res.body.photoSignedUrl).toContain('ttl=300');
      expect(enqueueMediaSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          targetTable: 'athletes',
          targetId: athleteA1Id,
          targetColumn: 'photo_url',
        }),
      );
    });
  });

  describe('2. Event Admin Verification, Rejection & Digital E-ID Signed JWT', () => {
    it('blocks E-ID card retrieval before athlete verification (409)', async () => {
      const tmAToken = await signAccessToken(tmTeamAId);
      await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/teams/${teamAId}/athletes/${athleteA1Id}/e-id`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(409);
    });

    it('verifies athlete -> issues Signed E-ID JWT, bulk-verifies, rejects with mandatory reason, and reissues E-ID', async () => {
      const adminToken = await signAccessToken(adminAId);
      const tmAToken = await signAccessToken(tmTeamAId);

      // Single verify A1
      const verifyRes = await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/athletes/${athleteA1Id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(verifyRes.body.isVerified).toBe(true);
      expect(verifyRes.body.hasActiveEid).toBe(true);

      // Retrieve E-ID card
      const cardRes = await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/teams/${teamAId}/athletes/${athleteA1Id}/e-id`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(200);
      athleteA1InitialEid = cardRes.body.eIdQrToken;
      expect(athleteA1InitialEid.split('.')).toHaveLength(3);
      expect(cardRes.body.photoSignedUrl).toContain('/private/');

      // Reissue E-ID -> produces brand new JWT with new jti
      const reissueRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/athletes/${athleteA1Id}/e-id/reissue`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      athleteA1ReissuedEid = reissueRes.body.eIdQrToken;
      expect(athleteA1ReissuedEid).not.toBe(athleteA1InitialEid);

      // Bulk verify A2 and B1
      const bulkRes = await request(app.getHttpServer())
        .post('/api/v1/e/event-a/athletes/bulk-verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ athleteIds: [athleteA2Id, athleteB1Id] })
        .expect(200);
      expect(bulkRes.body.verifiedCount).toBe(2);

      // Reject A3: missing reason -> 422
      await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/athletes/${athleteA3Id}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'no' })
        .expect(422);

      // Reject A3 with valid reason -> stores rejectionReason and revokes E-ID
      const rejectRes = await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/athletes/${athleteA3Id}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Photo is blurry, please upload a clear front-facing photo' })
        .expect(200);
      expect(rejectRes.body.isVerified).toBe(false);
      expect(rejectRes.body.rejectionReason).toContain('blurry');
      expect(rejectRes.body.hasActiveEid).toBe(false);

      // Team Manager editing verified athlete A2 fullName resets verification
      const editRes = await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/teams/${teamAId}/athletes/${athleteA2Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ fullName: 'Suda Rakdee Updated' })
        .expect(200);
      expect(editRes.body.isVerified).toBe(false);
      expect(editRes.body.hasActiveEid).toBe(false);

      // Re-verify A2 for check-in tests
      await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/athletes/${athleteA2Id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Admin list all athletes with filter
      const adminList = await request(app.getHttpServer())
        .get('/api/v1/e/event-a/athletes?isVerified=true')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(adminList.body.items.length).toBe(3);
    });
  });

  describe('3. Individual Sports Entries & Entry Athletes Quota Row-Lock (FOR UPDATE)', () => {
    it('supports multiple entries per team for individual sports with distinct athleteIds', async () => {
      const adminToken = await signAccessToken(adminAId);

      // Missing athleteId on individual sport -> 422
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divIndivId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId })
        .expect(422);

      // Athlete from Team B cannot be enrolled under Team A -> 403
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divIndivId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId, athleteId: athleteB1Id })
        .expect(403);

      // Enroll Athlete A1 and Athlete A2 from the same Team A in individual sport -> both 201
      const ind1 = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divIndivId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId, athleteId: athleteA1Id, seedNumber: 1 })
        .expect(201);
      expect(ind1.body.athleteId).toBe(athleteA1Id);

      const ind2 = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divIndivId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId, athleteId: athleteA2Id, seedNumber: 2 })
        .expect(201);
      expect(ind2.body.athleteId).toBe(athleteA2Id);

      // Duplicate (divisionId, athleteId) -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divIndivId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId, athleteId: athleteA1Id })
        .expect(409);
    });

    it('enforces row-locked maxAthletesPerTeam quota, team scope, update & remove on entry_athletes', async () => {
      const adminToken = await signAccessToken(adminAId);
      const tmAToken = await signAccessToken(tmTeamAId);
      const tmBToken = await signAccessToken(tmTeamBId);

      // Create Team A and Team B entries in Team Futsal division (maxAthletesPerTeam = 2)
      const eA = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divTeamId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamAId, seedNumber: 1 })
        .expect(201);
      teamAEntryId = eA.body.id;

      const eB = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/divisions/${divTeamId}/entries`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ teamId: teamBId, seedNumber: 2 })
        .expect(201);
      teamBEntryId = eB.body.id;

      // Cross-team manager B cannot modify Team A entry roster -> 403
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .send({ athleteId: athleteA1Id })
        .expect(403);

      // Team Manager A adds A1 (1/2) & A2 (2/2)
      queryRawSpy.mockClear();
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ athleteId: athleteA1Id, roleInEntry: 'Captain' })
        .expect(201);
      expect(queryRawSpy).toHaveBeenCalled();

      // Duplicate athlete in entry -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ athleteId: athleteA1Id })
        .expect(409);

      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ athleteId: athleteA2Id, roleInEntry: 'Goalkeeper' })
        .expect(201);

      // Adding A3 exceeds maxAthletesPerTeam (2) -> 422 ROSTER_QUOTA_EXCEEDED
      const quotaRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ athleteId: athleteA3Id })
        .expect(422);
      expect(quotaRes.body.error.details[0].code).toBe('ROSTER_QUOTA_EXCEEDED');

      // Withdraw A2 -> allows adding A3 -> then re-activating A2 blocked by quota (422)
      await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes/${athleteA2Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ status: 'withdrawn' })
        .expect(200);

      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ athleteId: athleteA3Id })
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes/${athleteA2Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ status: 'active' })
        .expect(422);

      // Remove A3 cleanly, then re-activate A2 for check-in tests
      await request(app.getHttpServer())
        .delete(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes/${athleteA3Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .patch(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes/${athleteA2Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ status: 'active' })
        .expect(200);

      // List entry roster summary
      const rosterSummary = await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(200);
      expect(rosterSummary.body.activeCount).toBe(2);
      expect(rosterSummary.body.maxAthletesPerTeam).toBe(2);

      // Add B1 to Team B entry
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/entries/${teamBEntryId}/athletes`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .send({ athleteId: athleteB1Id })
        .expect(201);
    });
  });

  describe('4. QR Match Roster Check-in (FR-06.1, PERM-MAT-01, ROLE-02, RISK-18)', () => {
    beforeAll(() => {
      const now = new Date();
      match1Id = generateUuidV7();
      matches.push({
        id: match1Id,
        eventId: eventAId,
        divisionId: divTeamId,
        venueId: null,
        roundNumber: 1,
        matchNumber: 1,
        stage: 'Final',
        groupName: null,
        startAt: now,
        durationMinutes: 40,
        scheduledEndAt: new Date(now.getTime() + 40 * 60_000),
        status: MatchStatus.scheduled,
        isBye: false,
        nextMatchId: null,
        nextSlot: null,
        loserNextMatchId: null,
        loserNextSlot: null,
        resultStatus: ResultStatus.pending,
        obsOverlayToken: 'obs-token-match-1',
        reportedBy: null,
        verifiedBy: null,
        verifiedAt: null,
        officializedAt: null,
        isUnlocked: false,
        unlockedBy: null,
        unlockedAt: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      });

      matchEntries.push(
        {
          id: generateUuidV7(),
          eventId: eventAId,
          matchId: match1Id,
          entryId: teamAEntryId,
          slot: 1,
          scoreNumeric: null,
          scoreDisplay: null,
          scoreDetail: null,
          outcome: null,
          rankPosition: null,
          version: 1,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: generateUuidV7(),
          eventId: eventAId,
          matchId: match1Id,
          entryId: teamBEntryId,
          slot: 2,
          scoreNumeric: null,
          scoreDisplay: null,
          scoreDetail: null,
          outcome: null,
          rankPosition: null,
          version: 1,
          createdAt: now,
          updatedAt: now,
        },
      );
    });

    it('blocks unassigned sport Scorekeeper from check-in (403 ROLE-02)', async () => {
      const otherSkToken = await signAccessToken(scorekeeperOtherId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${otherSkToken}`)
        .send({ token: athleteA1ReissuedEid })
        .expect(403);
    });

    it('rejects old/reissued E-ID token (422 EID_REVOKED), cross-event E-ID token (403), and pending/tampered token (422)', async () => {
      const skToken = await signAccessToken(scorekeeperFootId);

      // Old token before reissue -> 422 EID_REVOKED
      const revokedRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ token: athleteA1InitialEid })
        .expect(422);
      expect(revokedRes.body.error.code).toBe('EID_REVOKED');

      // Cross-event signed E-ID token -> 403 TENANT_ACCESS_DENIED
      const crossEventToken = await eidJwtService.signEidToken(athleteA1Id, eventBId, teamAId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ token: crossEventToken })
        .expect(403);

      // Pending placeholder token rejected by EidJwtService -> 422
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ token: 'pending:01900000-0000-7000-8000-000000000001' })
        .expect(422);

      // Tampered JWT signature rejected by EidJwtService -> 422
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ token: `${athleteA1ReissuedEid}tampered` })
        .expect(422);
    });

    it('verifies valid QR with photoSignedUrl, confirms check-in, blocks duplicate (409), and blocks removing checked-in athlete', async () => {
      const skToken = await signAccessToken(scorekeeperFootId);

      const verifyRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/verify-qr`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ token: athleteA1ReissuedEid })
        .expect(200);

      expect(verifyRes.body.eligible).toBe(true);
      expect(verifyRes.body.alreadyCheckedIn).toBe(false);
      expect(verifyRes.body.slot).toBe(1);
      expect(verifyRes.body.athlete.photoSignedUrl).toContain('/private/');

      // Confirm QR check-in
      const confirmRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/confirm`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ method: 'qr', token: athleteA1ReissuedEid })
        .expect(200);

      expect(confirmRes.body.method).toBe('qr');
      expect(confirmRes.body.checkedInBy).toBe(scorekeeperFootId);
      expect(auditLogs.some((a) => a.action === 'MATCH_ATHLETE_CHECKED_IN')).toBe(true);

      // Duplicate check-in -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/confirm`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ method: 'qr', token: athleteA1ReissuedEid })
        .expect(409);

      // Cannot delete checked-in athlete A1 from entry_athletes -> 409
      const tmAToken = await signAccessToken(tmTeamAId);
      await request(app.getHttpServer())
        .delete(`/api/v1/e/event-a/entries/${teamAEntryId}/athletes/${athleteA1Id}`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(409);
    });

    it('supports manual fallback check-in for verified eligible athletes & blocks unverified/non-roster athletes', async () => {
      const skToken = await signAccessToken(scorekeeperFootId);

      // Manual check-in for verified eligible athlete A2 via studentCode -> 200
      const manualRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/confirm`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ method: 'manual', studentCode: '660710002' })
        .expect(200);
      expect(manualRes.body.method).toBe('manual');
      expect(manualRes.body.athlete.id).toBe(athleteA2Id);

      // Manual check-in for unverified rejected athlete A3 -> 403 EID_NOT_VERIFIED
      const unverifiedRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/confirm`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ method: 'manual', athleteId: athleteA3Id })
        .expect(403);
      expect(unverifiedRes.body.error.code).toBe('EID_NOT_VERIFIED');

      // Roster view shows 2/2 checked in for Team A and 0/1 for Team B
      const rosterRes = await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/matches/${match1Id}/roster`)
        .set('Authorization', `Bearer ${skToken}`)
        .expect(200);

      expect(rosterRes.body.entries).toHaveLength(2);
      expect(rosterRes.body.entries[0].checkedInCount).toBe(2);
      expect(rosterRes.body.entries[0].eligibleCount).toBe(2);
      expect(rosterRes.body.entries[1].checkedInCount).toBe(0);
      expect(rosterRes.body.entries[1].eligibleCount).toBe(1);

      // Cancelled match rejects check-in (409)
      matches[0]!.status = MatchStatus.cancelled;
      await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/matches/${match1Id}/check-in/confirm`)
        .set('Authorization', `Bearer ${skToken}`)
        .send({ method: 'manual', athleteId: athleteB1Id })
        .expect(409);
      matches[0]!.status = MatchStatus.scheduled;
    });
  });

  describe('P2.1 Bulk Import Athletes (FR-04.2)', () => {
    it('supports atomic mode rollback on conflict and partial mode selective import with BR-005 protection', async () => {
      const tmAToken = await signAccessToken(tmTeamAId);
      const countBefore = athletes.length;

      // 1. Atomic mode with existing studentCode ('660710001') + cross-team code ('660720001') + in-batch duplicate -> 409 (0 inserted)
      const atomicFailRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes/bulk-import`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({
          mode: 'atomic',
          athletes: [
            { studentCode: '660799001', fullName: 'นายใหม่ หนึ่ง', consentAccepted: true },
            { studentCode: '660710001', fullName: 'ซ้ำทีมเดียวกัน', consentAccepted: true },
            { studentCode: '660720001', fullName: 'ซ้ำข้ามทีม BR-005', consentAccepted: true },
            { studentCode: '660799001', fullName: 'ซ้ำในแบตช์', consentAccepted: true },
          ],
        })
        .expect(409);

      expect(atomicFailRes.body.error.code).toBe('CONFLICT_DUPLICATE');
      expect(atomicFailRes.body.error.details).toHaveLength(3);
      expect(athletes.length).toBe(countBefore);

      // 2. Partial mode imports valid rows and skips conflicting rows
      const partialRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes/bulk-import`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({
          mode: 'partial',
          athletes: [
            { studentCode: '660799001', fullName: 'นายใหม่ หนึ่ง', consentAccepted: true },
            { studentCode: '660710001', fullName: 'ซ้ำทีมเดียวกัน', consentAccepted: true },
            { studentCode: '660720001', fullName: 'ซ้ำข้ามทีม BR-005', consentAccepted: true },
            { studentCode: '660799001', fullName: 'ซ้ำในแบตช์', consentAccepted: true },
            {
              studentCode: '660799002',
              fullName: 'นางสาวใหม่ สอง',
              identifierType: 'student_code',
              consentAccepted: true,
            },
          ],
        })
        .expect(201);

      expect(partialRes.body.mode).toBe('partial');
      expect(partialRes.body.totalSubmitted).toBe(5);
      expect(partialRes.body.importedCount).toBe(2);
      expect(partialRes.body.skippedCount).toBe(3);
      expect(partialRes.body.imported).toHaveLength(2);
      expect(partialRes.body.skipped).toHaveLength(3);
      expect(athletes.length).toBe(countBefore + 2);
      expect(auditLogs.some((a) => a.action === 'ATHLETES_BULK_IMPORTED')).toBe(true);

      // 3. Atomic mode succeeds cleanly when all rows are unique
      const atomicOkRes = await request(app.getHttpServer())
        .post(`/api/v1/e/event-a/teams/${teamAId}/athletes/bulk-import`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({
          mode: 'atomic',
          athletes: [{ studentCode: '660799003', fullName: 'นายใหม่ สาม', consentAccepted: true }],
        })
        .expect(201);

      expect(atomicOkRes.body.importedCount).toBe(1);
      expect(atomicOkRes.body.skippedCount).toBe(0);
    });
  });
});
