import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  CertificateStatus,
  DisputeStatus,
  DivisionFormat,
  EntryAthleteStatus,
  EntryStatus,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchStatus,
  MedalType,
  ResultStatus,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Athlete,
  type Certificate,
  type Dispute,
  type DisputeAttachment,
  type Division,
  type Entry,
  type EntryAthlete,
  type Event,
  type EventMembership,
  type Match,
  type MatchEntry,
  type Placement,
  type Sport,
  type Team,
  type User,
} from '@versport/database';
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
import { PlacementsCertificatesModule } from '../placements-certificates/placements-certificates.module';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { DisputesModule } from './disputes.module';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Sprint 3.2 HTTP Integration — Disputes Workflow & E-Certificates Pipeline (FR-08.4, FR-11.2, FR-15.3/15.4)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let enqueueCertSpy: jest.Mock;
  let queryRawSpy: jest.Mock;

  const eventId = generateUuidV7();
  const adminId = generateUuidV7();
  const tmAId = generateUuidV7();
  const tmBId = generateUuidV7();
  const tmCId = generateUuidV7();
  const multiTeamManagerId = generateUuidV7();

  const teamAId = generateUuidV7();
  const teamBId = generateUuidV7();
  const teamCId = generateUuidV7();
  const sportId = generateUuidV7();
  const divisionId = generateUuidV7();
  const entryAId = generateUuidV7();
  const entryBId = generateUuidV7();
  const athleteA1Id = generateUuidV7();
  const athleteB1Id = generateUuidV7();
  const matchId = generateUuidV7();
  const placementAId = generateUuidV7();
  const placementBId = generateUuidV7();

  let eventRow: Event;
  let matchRow: Match;
  let disputes: Dispute[];
  let attachments: DisputeAttachment[];
  let placements: Placement[];
  let entryAthletes: EntryAthlete[];
  let certificates: Certificate[];
  let auditLogs: Array<Record<string, unknown>>;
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
      [adminId, makeUser(adminId, 'admin-s32')],
      [tmAId, makeUser(tmAId, 'tm-a')],
      [tmBId, makeUser(tmBId, 'tm-b')],
      [tmCId, makeUser(tmCId, 'tm-c')],
      [multiTeamManagerId, makeUser(multiTeamManagerId, 'tm-multi')],
    ]);

    eventRow = {
      id: eventId,
      slug: 'su-s32',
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
      registrationOpenAt: null,
      registrationCloseAt: null,
      timezone: 'Asia/Bangkok',
      approvedBy: null,
      approvedAt: null,
      clonedFromEventId: null,
      createdAt: now,
      updatedAt: now,
    };

    const teamsById = new Map<string, Team>([
      [
        teamAId,
        {
          id: teamAId,
          eventId,
          name: 'Faculty of Science',
          shortName: 'SCI',
          colorHex: '#2563EB',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        teamBId,
        {
          id: teamBId,
          eventId,
          name: 'Faculty of Arts',
          shortName: 'ART',
          colorHex: '#DC2626',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        teamCId,
        {
          id: teamCId,
          eventId,
          name: 'Faculty of Music',
          shortName: 'MUS',
          colorHex: '#16A34A',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    const sport: Sport = {
      id: sportId,
      eventId,
      name: 'Volleyball',
      slug: 'volleyball',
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
      maxAthletesPerTeam: 12,
      defaultMatchDurationMin: 60,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const division: Division = {
      id: divisionId,
      eventId,
      sportId,
      name: 'Women Volleyball',
      format: DivisionFormat.knockout,
      thirdPlaceRule: ThirdPlaceRule.single,
      scoreType: ScoreType.sets,
      tieBreakerRules: { schema_version: 1, criteria: ['points'] },
      scoringConfig: null,
      qualificationConfig: null,
      createdAt: now,
      updatedAt: now,
    };

    const entriesById = new Map<string, Entry>([
      [
        entryAId,
        {
          id: entryAId,
          eventId,
          divisionId,
          teamId: teamAId,
          athleteId: null,
          groupName: null,
          seedNumber: 1,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        entryBId,
        {
          id: entryBId,
          eventId,
          divisionId,
          teamId: teamBId,
          athleteId: null,
          groupName: null,
          seedNumber: 2,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    const athletesById = new Map<string, Athlete>([
      [
        athleteA1Id,
        {
          id: athleteA1Id,
          eventId,
          teamId: teamAId,
          identifierType: 'student_code',
          studentCode: 'SECRET-660710001',
          fullName: 'Somying Science',
          photoUrl: 'events/private/secret-photo.webp',
          eIdQrToken: 'eid-a1',
          isVerified: true,
          rejectionReason: null,
          consentAt: now,
          anonymizedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        athleteB1Id,
        {
          id: athleteB1Id,
          eventId,
          teamId: teamBId,
          identifierType: 'student_code',
          studentCode: 'SECRET-660720001',
          fullName: 'Suda Arts',
          photoUrl: 'events/private/secret-photo-b.webp',
          eIdQrToken: 'eid-b1',
          isVerified: true,
          rejectionReason: null,
          consentAt: now,
          anonymizedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    matchRow = {
      id: matchId,
      eventId,
      divisionId,
      venueId: null,
      roundNumber: 1,
      matchNumber: 1,
      stage: 'Final',
      groupName: null,
      startAt: now,
      durationMinutes: 60,
      scheduledEndAt: now,
      status: MatchStatus.finished,
      isBye: false,
      nextMatchId: null,
      nextSlot: null,
      loserNextMatchId: null,
      loserNextSlot: null,
      resultStatus: ResultStatus.verified,
      obsOverlayToken: 'obs-s32-token',
      reportedBy: adminId,
      verifiedBy: adminId,
      verifiedAt: new Date(Date.now() - 5 * 60_000), // 5 minutes ago (inside 30m window)
      officializedAt: null,
      isUnlocked: false,
      unlockedBy: null,
      unlockedAt: null,
      version: 2,
      createdAt: now,
      updatedAt: now,
    };

    const matchEntries: MatchEntry[] = [
      {
        id: generateUuidV7(),
        eventId,
        matchId,
        entryId: entryAId,
        slot: 1,
        scoreNumeric: 3 as unknown as MatchEntry['scoreNumeric'],
        scoreDisplay: '3',
        scoreDetail: null,
        outcome: null,
        rankPosition: 1,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: generateUuidV7(),
        eventId,
        matchId,
        entryId: entryBId,
        slot: 2,
        scoreNumeric: 1 as unknown as MatchEntry['scoreNumeric'],
        scoreDisplay: '1',
        scoreDetail: null,
        outcome: null,
        rankPosition: 2,
        version: 1,
        createdAt: now,
        updatedAt: now,
      },
    ];

    disputes = [];
    attachments = [];
    placements = [
      {
        id: placementAId,
        eventId,
        divisionId,
        entryId: entryAId,
        rank: 1,
        medalType: MedalType.gold,
        points: 10,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: placementBId,
        eventId,
        divisionId,
        entryId: entryBId,
        rank: 2,
        medalType: MedalType.silver,
        points: 7,
        createdAt: now,
        updatedAt: now,
      },
    ];
    entryAthletes = []; // Initially empty to test MISSING_ENTRY_ATHLETES guard
    certificates = [];
    auditLogs = [];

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
        userId: tmAId,
        role: EventRole.team_manager,
        teamId: teamAId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId,
        userId: tmBId,
        role: EventRole.team_manager,
        teamId: teamBId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId,
        userId: tmCId,
        role: EventRole.team_manager,
        teamId: teamCId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
    ];

    memberships.push(
      ...[teamBId, teamAId].map((teamId) => ({
        id: generateUuidV7(),
        eventId,
        userId: multiTeamManagerId,
        role: EventRole.team_manager,
        teamId,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      })),
    );

    queryRawSpy = jest.fn().mockResolvedValue([{ id: matchId }]);

    const hydrateDispute = (d: Dispute) => ({
      ...d,
      team: teamsById.get(d.teamId) ?? null,
      attachments: attachments.filter((a) => a.disputeId === d.id),
    });

    const hydrateCert = (c: Certificate) => {
      const p = placements.find((row) => row.id === c.placementId)!;
      const e = entriesById.get(p.entryId)!;
      const t = teamsById.get(e.teamId)!;
      const a = c.athleteId ? athletesById.get(c.athleteId) : null;
      return {
        ...c,
        event: { name: eventRow.name, institutionName: eventRow.institutionName },
        athlete: a ? { id: a.id, fullName: a.fullName } : null,
        placement: {
          ...p,
          division: { name: division.name, sport: { name: sport.name } },
          entry: { teamId: e.teamId, team: { id: t.id, name: t.name } },
        },
      };
    };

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
      division: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          Promise.resolve(where.id === divisionId && where.eventId === eventId ? division : null),
        ),
      },
      match: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) => {
          if (where.id !== matchId || where.eventId !== eventId) return Promise.resolve(null);
          return Promise.resolve({
            ...matchRow,
            matchEntries: matchEntries.map((me) => ({
              ...me,
              entry: entriesById.get(me.entryId)!,
            })),
          });
        }),
        count: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              divisionId?: string;
              status?: { not: MatchStatus };
              resultStatus?: { not: ResultStatus };
            };
          }) => {
            const matchHits =
              matchRow.eventId === where.eventId &&
              (!where.divisionId || matchRow.divisionId === where.divisionId) &&
              (!where.status?.not || matchRow.status !== where.status.not) &&
              (!where.resultStatus?.not || matchRow.resultStatus !== where.resultStatus.not);
            return Promise.resolve(matchHits ? 1 : 0);
          },
        ),
        update: jest.fn(
          ({ data }: { data: { resultStatus?: ResultStatus; version?: unknown } }) => {
            if (data.resultStatus) matchRow.resultStatus = data.resultStatus;
            matchRow.version += 1;
            return Promise.resolve(matchRow);
          },
        ),
      },
      dispute: {
        findMany: jest.fn(
          ({
            where,
            skip = 0,
            take = 20,
          }: {
            where: {
              eventId: string;
              status?: DisputeStatus;
              matchId?: string;
              teamId?: string;
            };
            skip?: number;
            take?: number;
          }) => {
            const filtered = disputes.filter((d) => {
              if (d.eventId !== where.eventId) return false;
              if (where.status && d.status !== where.status) return false;
              if (where.matchId && d.matchId !== where.matchId) return false;
              if (where.teamId && d.teamId !== where.teamId) return false;
              return true;
            });
            return Promise.resolve(filtered.slice(skip, skip + take).map(hydrateDispute));
          },
        ),
        count: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              matchId?: string;
              teamId?: string;
              id?: { not: string };
              status?: DisputeStatus | { in: DisputeStatus[] };
            };
          }) =>
            Promise.resolve(
              disputes.filter((d) => {
                if (d.eventId !== where.eventId) return false;
                if (where.matchId && d.matchId !== where.matchId) return false;
                if (where.teamId && d.teamId !== where.teamId) return false;
                if (where.id?.not && d.id === where.id.not) return false;
                if (typeof where.status === 'string' && d.status !== where.status) return false;
                if (
                  typeof where.status === 'object' &&
                  where.status?.in &&
                  !where.status.in.includes(d.status)
                ) {
                  return false;
                }
                return true;
              }).length,
            ),
        ),
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) => {
          const found = disputes.find((d) => d.id === where.id && d.eventId === where.eventId);
          return Promise.resolve(found ? hydrateDispute(found) : null);
        }),
        create: jest.fn(({ data }: { data: Partial<Dispute> }) => {
          const ts = new Date();
          const row: Dispute = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            matchId: data.matchId!,
            teamId: data.teamId!,
            submittedBy: data.submittedBy!,
            reason: data.reason!,
            status: data.status ?? DisputeStatus.open,
            reviewedBy: null,
            decisionNote: null,
            submittedAt: data.submittedAt ?? ts,
            resolvedAt: null,
            createdAt: ts,
            updatedAt: ts,
          };
          disputes.push(row);
          return Promise.resolve(hydrateDispute(row));
        }),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<Dispute> }) => {
          const idx = disputes.findIndex((d) => d.id === where.id);
          const current = disputes[idx]!;
          disputes[idx] = { ...current, ...data, updatedAt: new Date() };
          return Promise.resolve(hydrateDispute(disputes[idx]!));
        }),
      },
      disputeAttachment: {
        create: jest.fn(({ data }: { data: Partial<DisputeAttachment> }) => {
          const row: DisputeAttachment = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            disputeId: data.disputeId!,
            fileUrl: data.fileUrl!,
            mimeType: data.mimeType!,
            fileSizeBytes: data.fileSizeBytes!,
            uploadedBy: data.uploadedBy!,
            createdAt: new Date(),
          };
          attachments.push(row);
          return Promise.resolve(row);
        }),
      },
      placement: {
        findMany: jest.fn(({ where }: { where: { eventId: string; divisionId: string } }) =>
          Promise.resolve(
            placements
              .filter((p) => p.eventId === where.eventId && p.divisionId === where.divisionId)
              .map((p) => {
                const e = entriesById.get(p.entryId)!;
                const t = teamsById.get(e.teamId)!;
                return { ...p, entry: { ...e, team: { id: t.id, name: t.name } } };
              }),
          ),
        ),
      },
      entryAthlete: {
        findMany: jest.fn(
          ({
            where,
          }: {
            where: { eventId: string; entryId: { in: string[] }; status: EntryAthleteStatus };
          }) =>
            Promise.resolve(
              entryAthletes
                .filter(
                  (ea) =>
                    ea.eventId === where.eventId &&
                    where.entryId.in.includes(ea.entryId) &&
                    ea.status === where.status,
                )
                .map((ea) => {
                  const a = athletesById.get(ea.athleteId)!;
                  return { ...ea, athlete: { id: a.id, fullName: a.fullName } };
                }),
            ),
        ),
      },
      certificate: {
        findMany: jest.fn(
          ({
            where,
            skip = 0,
            take = 50,
          }: {
            where: {
              eventId: string;
              placementId?: { in: string[] };
              status?: CertificateStatus;
              placement?: { divisionId?: string; entry?: { teamId?: string } };
            };
            skip?: number;
            take?: number;
          }) => {
            const filtered = certificates.filter((c) => {
              if (c.eventId !== where.eventId) return false;
              if (where.status && c.status !== where.status) return false;
              if (where.placementId?.in && !where.placementId.in.includes(c.placementId))
                return false;
              if (where.placement) {
                const p = placements.find((row) => row.id === c.placementId)!;
                const e = entriesById.get(p.entryId)!;
                if (where.placement.divisionId && p.divisionId !== where.placement.divisionId)
                  return false;
                if (where.placement.entry?.teamId && e.teamId !== where.placement.entry.teamId)
                  return false;
              }
              return true;
            });
            return Promise.resolve(filtered.slice(skip, skip + take).map(hydrateCert));
          },
        ),
        count: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              status?: CertificateStatus;
              placement?: { divisionId?: string; entry?: { teamId?: string } };
            };
          }) =>
            Promise.resolve(
              certificates.filter((c) => {
                if (c.eventId !== where.eventId) return false;
                if (where.status && c.status !== where.status) return false;
                if (where.placement) {
                  const p = placements.find((row) => row.id === c.placementId)!;
                  const e = entriesById.get(p.entryId)!;
                  if (where.placement.divisionId && p.divisionId !== where.placement.divisionId)
                    return false;
                  if (where.placement.entry?.teamId && e.teamId !== where.placement.entry.teamId)
                    return false;
                }
                return true;
              }).length,
            ),
        ),
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) => {
          const found = certificates.find((c) => c.id === where.id && c.eventId === where.eventId);
          return Promise.resolve(found ? hydrateCert(found) : null);
        }),
        create: jest.fn(({ data }: { data: Partial<Certificate> }) => {
          const ts = new Date();
          const row: Certificate = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            placementId: data.placementId!,
            athleteId: data.athleteId ?? null,
            verifyCode: data.verifyCode!,
            pdfUrl: data.pdfUrl ?? null,
            status: data.status ?? CertificateStatus.active,
            issuedAt: ts,
            revokedAt: null,
            revokedReason: null,
            updatedAt: ts,
          };
          certificates.push(row);
          return Promise.resolve(hydrateCert(row));
        }),
        update: jest.fn(
          ({ where, data }: { where: { id: string }; data: Partial<Certificate> }) => {
            const idx = certificates.findIndex((c) => c.id === where.id);
            const current = certificates[idx]!;
            certificates[idx] = { ...current, ...data, updatedAt: new Date() };
            return Promise.resolve(hydrateCert(certificates[idx]!));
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
          findUnique: jest.fn(({ where }: { where: { slug?: string; id?: string } }) =>
            Promise.resolve(
              where.slug === eventRow.slug || where.id === eventRow.id ? eventRow : null,
            ),
          ),
        },
        certificate: {
          findUnique: jest.fn(({ where }: { where: { verifyCode: string } }) => {
            const found = certificates.find((c) => c.verifyCode === where.verifyCode);
            return Promise.resolve(found ? hydrateCert(found) : null);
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

    enqueueCertSpy = jest.fn().mockResolvedValue({ jobId: 'cert-job-1', skipped: false });
    const storageMock = {
      uploadValidatedBuffer: jest.fn(async (input: { eventId: string }) => ({
        bucket: 'versport-private',
        key: `events/${input.eventId}/disputes/evidence/${generateUuidV7()}.png`,
        visibility: 'private',
        mimeType: 'image/png',
        extension: 'png',
        sizeBytes: VALID_PNG.length,
        publicUrl: null,
      })),
      uploadWithRollback: jest.fn(
        async (
          input: { eventId: string },
          commit: (u: {
            bucket: string;
            key: string;
            mimeType: string;
            sizeBytes: number;
          }) => Promise<unknown>,
        ) =>
          commit({
            bucket: 'versport-private',
            key: `events/${input.eventId}/disputes/evidence/${generateUuidV7()}.png`,
            mimeType: 'image/png',
            sizeBytes: VALID_PNG.length,
          }),
      ),
      getPresignedDownloadUrl: jest.fn(
        async (key: string, vis: string, ttl: number) =>
          `https://signed.versport.local/${vis}/${key}?ttl=${ttl}`,
      ),
      deleteObjectSafely: jest.fn().mockResolvedValue(undefined),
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
        StorageModule,
        QueueModule,
        AuthModule,
        TenantContextModule,
        VenuesModule,
        SportsDivisionsModule,
        DisputesModule,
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
      .useValue({ enqueueCertificateGeneration: enqueueCertSpy })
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

  let disputeId: string;
  let certAId: string;
  let certAVerifyCode: string;

  describe('1. Disputes Workflow (FR-11.2, FR-15.3, BR-008)', () => {
    it('blocks non-participant Team Manager C (403) and blocks disputes past 30-min window (409)', async () => {
      const tmCToken = await signToken(tmCId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/matches/${matchId}/disputes`)
        .set('Authorization', `Bearer ${tmCToken}`)
        .send({ reason: 'Team C trying to dispute Team A vs B match' })
        .expect(403);

      // Simulate 31 minutes elapsed since verifiedAt -> 409 DISPUTE_WINDOW_EXPIRED
      const prevVerifiedAt = matchRow.verifiedAt;
      matchRow.verifiedAt = new Date(Date.now() - 31 * 60_000);

      const tmAToken = await signToken(tmAId);
      const expiredRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/matches/${matchId}/disputes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .send({ reason: 'Late dispute submitted after 30 minutes' })
        .expect(409);
      expect(expiredRes.body.error.code).toBe('DISPUTE_WINDOW_EXPIRED');

      matchRow.verifiedAt = prevVerifiedAt;
    });

    it('submits dispute with private evidence within 30m, locks match as disputed, enforces team scope, and dismisses cleanly', async () => {
      const tmAToken = await signToken(tmAId);
      const tmBToken = await signToken(tmBId);
      const adminToken = await signToken(adminId);

      const submitRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/matches/${matchId}/disputes`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .field('reason', 'Set 2 final point was incorrectly scored against Science')
        .attach('files', VALID_PNG, 'evidence.png')
        .expect(201);

      disputeId = submitRes.body.id;
      expect(submitRes.body.status).toBe(DisputeStatus.open);
      expect(submitRes.body.attachments).toHaveLength(1);
      expect(submitRes.body.attachments[0].downloadSignedUrl).toContain('/private/');
      expect(matchRow.resultStatus).toBe(ResultStatus.disputed);
      expect(queryRawSpy).toHaveBeenCalled();

      // Team Manager B cannot inspect Team A's dispute -> 403
      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s32/disputes/${disputeId}`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .expect(403);

      // Team Manager B list sees 0 disputes, Team Manager A sees 1
      const tmBList = await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/disputes')
        .set('Authorization', `Bearer ${tmBToken}`)
        .expect(200);
      expect(tmBList.body.items).toHaveLength(0);

      const tmAList = await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/disputes')
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(200);
      expect(tmAList.body.items).toHaveLength(1);

      const multiTeamToken = await signToken(multiTeamManagerId);
      const selectedTeamDisputes = await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/disputes')
        .query({ teamId: teamAId })
        .set('Authorization', `Bearer ${multiTeamToken}`)
        .expect(200);
      expect(selectedTeamDisputes.body.items.map((item: Dispute) => item.id)).toEqual([disputeId]);
      expect(selectedTeamDisputes.body.pagination.total).toBe(1);

      await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/disputes')
        .query({ teamId: teamCId })
        .set('Authorization', `Bearer ${multiTeamToken}`)
        .expect(403);

      // Attach extra evidence while open -> 201
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/disputes/${disputeId}/attachments`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .attach('file', VALID_PNG, 'evidence-2.png')
        .expect(201);

      // Admin moves open -> under_review -> 200
      await request(app.getHttpServer())
        .patch(`/api/v1/e/su-s32/disputes/${disputeId}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'under_review' })
        .expect(200);

      // Dismiss without mandatory decisionNote -> 422
      await request(app.getHttpServer())
        .patch(`/api/v1/e/su-s32/disputes/${disputeId}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'dismissed' })
        .expect(422);

      // Dismiss with decisionNote -> restores match back to verified!
      const dismissRes = await request(app.getHttpServer())
        .patch(`/api/v1/e/su-s32/disputes/${disputeId}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'dismissed',
          decisionNote: 'Official referee video confirms score was accurate.',
        })
        .expect(200);
      expect(dismissRes.body.status).toBe(DisputeStatus.dismissed);
      expect(dismissRes.body.resolvedAt).toBeTruthy();
      expect(matchRow.resultStatus).toBe(ResultStatus.verified);

      // Reviewing or attaching to resolved dispute -> 409
      await request(app.getHttpServer())
        .patch(`/api/v1/e/su-s32/disputes/${disputeId}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'upheld', decisionNote: 'Cannot reopen' })
        .expect(409);

      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/disputes/${disputeId}/attachments`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .attach('file', VALID_PNG, 'too-late.png')
        .expect(409);
    });
  });

  describe('2. E-Certificates Issuance, Download, Revocation & Public PDPA Verification (FR-08.4, FR-15.4)', () => {
    it('blocks issuance before division matches are official (409) and when entry_athletes missing (422)', async () => {
      const adminToken = await signToken(adminId);

      // Match is currently `verified` (not `official`) -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/divisions/${divisionId}/certificates/issue`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);

      // Officialize match, but entry_athletes is still empty -> 422 MISSING_ENTRY_ATHLETES
      matchRow.resultStatus = ResultStatus.official;
      matchRow.officializedAt = new Date();

      const missingRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/divisions/${divisionId}/certificates/issue`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(422);
      expect(missingRes.body.error.details[0].code).toBe('MISSING_ENTRY_ATHLETES');
    });

    it('issues certificates idempotently, enqueues PDF jobs, serves Presigned download, verifies PDPA whitelist & revokes', async () => {
      const adminToken = await signToken(adminId);
      const tmAToken = await signToken(tmAId);
      const tmBToken = await signToken(tmBId);

      // Populate active entry_athletes for both placed entries
      entryAthletes.push(
        {
          id: generateUuidV7(),
          eventId,
          entryId: entryAId,
          athleteId: athleteA1Id,
          roleInEntry: 'Captain',
          status: EntryAthleteStatus.active,
          createdAt: new Date(),
        },
        {
          id: generateUuidV7(),
          eventId,
          entryId: entryBId,
          athleteId: athleteB1Id,
          roleInEntry: 'Captain',
          status: EntryAthleteStatus.active,
          createdAt: new Date(),
        },
      );

      // Issue certificates -> 201, 2 created, 2 jobs enqueued
      const issueRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/divisions/${divisionId}/certificates/issue`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);

      expect(issueRes.body.issuedCount).toBe(2);
      expect(issueRes.body.skippedExistingCount).toBe(0);
      expect(enqueueCertSpy).toHaveBeenCalledTimes(2);

      const certA = issueRes.body.certificates.find(
        (c: { athleteId: string }) => c.athleteId === athleteA1Id,
      );
      certAId = certA.id;
      certAVerifyCode = certA.verifyCode;
      expect(certAVerifyCode).toHaveLength(12);

      const multiTeamToken = await signToken(multiTeamManagerId);
      const selectedTeamCertificates = await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/certificates')
        .query({ teamId: teamAId })
        .set('Authorization', `Bearer ${multiTeamToken}`)
        .expect(200);
      expect(selectedTeamCertificates.body.items.map((item: Certificate) => item.id)).toEqual([
        certAId,
      ]);
      expect(selectedTeamCertificates.body.pagination.total).toBe(1);

      const defaultTeamCertificates = await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/certificates')
        .set('Authorization', `Bearer ${multiTeamToken}`)
        .expect(200);
      expect(
        defaultTeamCertificates.body.items.map((item: { teamId: string }) => item.teamId),
      ).toEqual([teamBId]);

      await request(app.getHttpServer())
        .get('/api/v1/e/su-s32/certificates')
        .query({ teamId: teamCId })
        .set('Authorization', `Bearer ${multiTeamToken}`)
        .expect(403);

      // Idempotent second call skips already-active certificates
      const reIssueRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/divisions/${divisionId}/certificates/issue`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);
      expect(reIssueRes.body.issuedCount).toBe(0);
      expect(reIssueRes.body.skippedExistingCount).toBe(2);

      // Download before worker writes pdfUrl -> 409 CERTIFICATE_PDF_PENDING
      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s32/certificates/${certAId}/download`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(409);

      // Simulate worker finishing PDF render
      const certRow = certificates.find((c) => c.id === certAId)!;
      certRow.pdfUrl = `events/${eventId}/certificates/${certAId}.pdf`;

      // Team Manager A downloads own team cert -> 200 Presigned URL
      const dlRes = await request(app.getHttpServer())
        .get(`/api/v1/e/su-s32/certificates/${certAId}/download`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(200);
      expect(dlRes.body.downloadUrl).toContain('/private/');

      // Team Manager B cannot download Team A cert -> 403
      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s32/certificates/${certAId}/download`)
        .set('Authorization', `Bearer ${tmBToken}`)
        .expect(403);

      // Zero-Login Public Verify -> VALID & STRICT PDPA Whitelist (ZERO studentCode / photoUrl!)
      const verifyRes = await request(app.getHttpServer())
        .get(`/verify/${certAVerifyCode}`)
        .expect(200);
      expect(verifyRes.body.status).toBe('VALID');
      expect(verifyRes.body.fullName).toBe('Somying Science');
      expect(verifyRes.body.teamName).toBe('Faculty of Science');
      expect(verifyRes.body.sportName).toBe('Volleyball');
      expect(verifyRes.body.rank).toBe(1);
      expect(verifyRes.body.medalType).toBe(MedalType.gold);
      expect(verifyRes.body.studentCode).toBeUndefined();
      expect(verifyRes.body.photoUrl).toBeUndefined();
      expect(JSON.stringify(verifyRes.body)).not.toContain('SECRET-660710001');

      // Unknown / malformed code -> generic 404
      await request(app.getHttpServer()).get('/verify/INVALIDCODE99').expect(404);
      await request(app.getHttpServer()).get('/verify/bad!').expect(404);

      // Event Admin revokes certA -> download returns 410 Gone, /verify returns REVOKED!
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/certificates/${certAId}/revoke`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Revoked following committee ruling' })
        .expect(200);

      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s32/certificates/${certAId}/download`)
        .set('Authorization', `Bearer ${tmAToken}`)
        .expect(410);

      const revokedVerify = await request(app.getHttpServer())
        .get(`/verify/${certAVerifyCode}`)
        .expect(200);
      expect(revokedVerify.body.status).toBe('REVOKED');
      expect(revokedVerify.body.revokedReason).toContain('committee ruling');

      // Re-revoking returns 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s32/certificates/${certAId}/revoke`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Duplicate revoke attempt' })
        .expect(409);
    });
  });
});
