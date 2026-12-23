import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  EntryAthleteStatus,
  EntryStatus,
  EventStatus,
  SportCategory,
  type Athlete,
  type Entry,
  type EntryAthlete,
  type Prisma,
  type Team,
} from '@versport/database';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import { AthletesService } from '../../teams-athletes/services/athletes.service';
import { TeamsService } from '../../teams-athletes/services/teams.service';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type {
  AddEntryAthleteInput,
  CreateEntryInput,
  ListEntriesQuery,
  UpdateEntryAthleteInput,
  UpdateEntryInput,
} from '../dto/entries.schemas';
import type {
  EntryAthleteItem,
  EntryItem,
  EntryRosterSummary,
} from '../interfaces/entries.interfaces';

/**
 * Maximum enrolled entries per division per NFR-06 & DEC-BIZ-016.
 */
export const MAX_ENTRIES_PER_DIVISION = 32;

export const ENTRY_AUDIT_ACTIONS = {
  ENTRY_CREATED: 'ENTRY_CREATED',
  ENTRY_UPDATED: 'ENTRY_UPDATED',
  ENTRY_DELETED: 'ENTRY_DELETED',
  ENTRY_ATHLETE_ADDED: 'ENTRY_ATHLETE_ADDED',
  ENTRY_ATHLETE_UPDATED: 'ENTRY_ATHLETE_UPDATED',
  ENTRY_ATHLETE_REMOVED: 'ENTRY_ATHLETE_REMOVED',
} as const;

type EntryAthleteWithAthlete = EntryAthlete & {
  athlete: Pick<Athlete, 'id' | 'teamId' | 'studentCode' | 'fullName' | 'isVerified'>;
};

/**
 * Entries Domain Service (FR-04.1, FR-04.2, FR-14.2, BR-002, DEC-BIZ-001, DEC-DB-004, NFR-06).
 *
 * Enforces:
 * - Cross-module tenant checks via SportsDivisionsService, TeamsService & AthletesService
 * - Team sport uniqueness (1 Entry per team per division — DEC-BIZ-001)
 * - Individual sport enrollment (multiple entries per team with distinct athleteId — DEC-BIZ-001)
 * - Division capacity guardrail (<= 32 entries per division — NFR-06)
 * - Unique seedNumber within a division
 * - Row-locked `entry_athletes` roster quota enforcement (`SELECT ... FOR UPDATE`)
 * - ON DELETE RESTRICT when referenced by matches, rosters, or placements
 */
@Injectable()
export class EntriesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly sportsDivisionsService: SportsDivisionsService,
    private readonly teamsService: TeamsService,
    private readonly athletesService: AthletesService,
  ) {}

  async listEntriesByDivision(
    eventId: string,
    divisionId: string,
    query: ListEntriesQuery,
  ): Promise<EntryItem[]> {
    await this.sportsDivisionsService.getDivisionById(eventId, divisionId);

    const where: Prisma.EntryWhereInput = {
      eventId,
      divisionId,
      ...(query.groupName ? { groupName: query.groupName } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.entry.findMany({
        where,
        include: { team: true, athlete: { select: { fullName: true } } },
        orderBy: [{ seedNumber: 'asc' }, { groupName: 'asc' }, { createdAt: 'asc' }],
      }),
    );

    return rows.map((row) => ({
      ...this.mapEntry(row, row.team),
      ...(row.athlete?.fullName ? { athleteName: row.athlete.fullName } : {}),
    }));
  }

  async getEntryById(eventId: string, entryId: string): Promise<EntryItem> {
    const entry = await this.prisma.withTenant(eventId, (tx) =>
      tx.entry.findFirst({
        where: { id: entryId, eventId },
        include: { team: true },
      }),
    );
    if (!entry) {
      throw new NotFoundException({
        code: 'ENTRY_NOT_FOUND',
        message: 'Entry not found in this event',
      });
    }
    return this.mapEntry(entry, entry.team);
  }

  async createEntry(
    eventId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    input: CreateEntryInput,
    metadata?: RequestMetadata,
  ): Promise<EntryItem> {
    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);
    const sport = await this.sportsDivisionsService.getSportById(eventId, division.sportId);
    await this.teamsService.assertTeamBelongsToEvent(eventId, input.teamId);

    // DEC-BIZ-001: Individual sports require an athleteId belonging to the enrolling team
    if (sport.sportCategory === SportCategory.individual) {
      if (!input.athleteId) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Individual sport entries require an athleteId (DEC-BIZ-001)',
          details: [{ field: 'athleteId', message: 'Required for individual sport' }],
        });
      }
      await this.athletesService.assertAthleteBelongsToTeam(eventId, input.teamId, input.athleteId);
    }

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const currentCount = await tx.entry.count({
        where: { eventId, divisionId, status: EntryStatus.active },
      });
      if (input.status === EntryStatus.active && currentCount >= MAX_ENTRIES_PER_DIVISION) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: `Division has reached the maximum capacity of ${MAX_ENTRIES_PER_DIVISION} active entries`,
          details: [{ field: 'divisionId', code: 'DIVISION_CAPACITY_EXCEEDED', message: 'Max 32' }],
        });
      }

      // DEC-BIZ-001: Team sports allow at most 1 entry per team in a division
      if (sport.sportCategory === SportCategory.team) {
        const dupTeam = await tx.entry.findFirst({
          where: { eventId, divisionId, teamId: input.teamId },
          select: { id: true },
        });
        if (dupTeam) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: 'This team is already enrolled in this team-sport division',
          });
        }
      } else if (input.athleteId) {
        // Individual sport: allow multiple entries per team, but reject duplicate (divisionId, athleteId)
        const dupAthlete = await tx.entry.findFirst({
          where: { eventId, divisionId, athleteId: input.athleteId },
          select: { id: true },
        });
        if (dupAthlete) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: 'This athlete is already enrolled in this individual-sport division',
          });
        }
      }

      if (input.seedNumber !== undefined && input.seedNumber !== null) {
        const dupSeed = await tx.entry.findFirst({
          where: { eventId, divisionId, seedNumber: input.seedNumber },
          select: { id: true },
        });
        if (dupSeed) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Seed number ${input.seedNumber} is already assigned in this division`,
          });
        }
      }

      const entry = await tx.entry.create({
        data: {
          eventId,
          divisionId,
          teamId: input.teamId,
          athleteId: sport.sportCategory === SportCategory.individual ? input.athleteId : null,
          groupName: input.groupName ?? null,
          seedNumber: input.seedNumber ?? null,
          status: input.status,
        },
        include: { team: true },
      });

      // For individual sports, auto-register the athlete in entry_athletes so QR check-in works uniformly
      if (sport.sportCategory === SportCategory.individual && input.athleteId) {
        await tx.entryAthlete.create({
          data: {
            eventId,
            entryId: entry.id,
            athleteId: input.athleteId,
            roleInEntry: 'individual',
            status: EntryAthleteStatus.active,
          },
        });
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_CREATED,
        actorUserId: actor.id,
        targetTable: 'entries',
        targetId: entry.id,
        newValue: {
          divisionId,
          teamId: entry.teamId,
          athleteId: entry.athleteId,
          groupName: entry.groupName,
          seedNumber: entry.seedNumber,
          status: entry.status,
        },
        metadata,
      });

      return entry;
    });

    return this.mapEntry(created, created.team);
  }

  async updateEntry(
    eventId: string,
    divisionId: string,
    entryId: string,
    actor: AuthenticatedUser,
    input: UpdateEntryInput,
    metadata?: RequestMetadata,
  ): Promise<EntryItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.entry.findFirst({
        where: { id: entryId, divisionId, eventId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ENTRY_NOT_FOUND',
          message: 'Entry not found in this division',
        });
      }

      if (
        input.seedNumber !== undefined &&
        input.seedNumber !== null &&
        input.seedNumber !== existing.seedNumber
      ) {
        const dupSeed = await tx.entry.findFirst({
          where: { eventId, divisionId, seedNumber: input.seedNumber, id: { not: entryId } },
          select: { id: true },
        });
        if (dupSeed) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Seed number ${input.seedNumber} is already assigned in this division`,
          });
        }
      }

      const entry = await tx.entry.update({
        where: { id: entryId },
        data: {
          ...(input.groupName !== undefined ? { groupName: input.groupName } : {}),
          ...(input.seedNumber !== undefined ? { seedNumber: input.seedNumber } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
        include: { team: true },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_UPDATED,
        actorUserId: actor.id,
        targetTable: 'entries',
        targetId: entryId,
        oldValue: {
          groupName: existing.groupName,
          seedNumber: existing.seedNumber,
          status: existing.status,
        },
        newValue: {
          groupName: entry.groupName,
          seedNumber: entry.seedNumber,
          status: entry.status,
        },
        metadata,
      });

      return entry;
    });

    return this.mapEntry(updated, updated.team);
  }

  async deleteEntry(
    eventId: string,
    divisionId: string,
    entryId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ deleted: true; entryId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.entry.findFirst({
        where: { id: entryId, divisionId, eventId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ENTRY_NOT_FOUND',
          message: 'Entry not found in this division',
        });
      }

      const [matchEntryCount, rosterCount, placementCount] = await Promise.all([
        tx.matchEntry.count({ where: { eventId, entryId } }),
        tx.matchRoster.count({ where: { eventId, entryId } }),
        tx.placement.count({ where: { eventId, entryId } }),
      ]);

      if (matchEntryCount > 0 || rosterCount > 0 || placementCount > 0) {
        throw new ConflictException({
          code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
          message:
            'Cannot delete entry because it is referenced by matches, rosters, or placements (ON DELETE RESTRICT)',
        });
      }

      await tx.entry.delete({ where: { id: entryId } });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_DELETED,
        actorUserId: actor.id,
        targetTable: 'entries',
        targetId: entryId,
        oldValue: { divisionId, teamId: existing.teamId },
        metadata,
      });
    });

    return { deleted: true, entryId };
  }

  // ===========================================================================
  // Entry Athletes Roster & Quota Row-Lock (FR-04.2, DEC-DB-004, PERM-ATH-01)
  // ===========================================================================

  async listEntryAthletes(
    eventId: string,
    entryId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<EntryRosterSummary> {
    const entry = await this.getEntryById(eventId, entryId);
    this.assertEntryTeamScope(entry.teamId, actor, memberships);

    const division = await this.sportsDivisionsService.getDivisionById(eventId, entry.divisionId);
    const sport = await this.sportsDivisionsService.getSportById(eventId, division.sportId);

    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.entryAthlete.findMany({
        where: { eventId, entryId },
        include: {
          athlete: {
            select: {
              id: true,
              teamId: true,
              studentCode: true,
              fullName: true,
              isVerified: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
    );

    const athletes = rows.map((row) => this.mapEntryAthlete(row as EntryAthleteWithAthlete));
    const activeCount = athletes.filter((a) => a.status === EntryAthleteStatus.active).length;

    return {
      entryId: entry.id,
      teamId: entry.teamId,
      divisionId: entry.divisionId,
      minAthletesPerTeam: sport.minAthletesPerTeam,
      maxAthletesPerTeam: sport.maxAthletesPerTeam,
      activeCount,
      athletes,
    };
  }

  async addAthleteToEntry(
    eventId: string,
    entryId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: AddEntryAthleteInput,
    metadata?: RequestMetadata,
  ): Promise<EntryAthleteItem> {
    const entry = await this.getEntryById(eventId, entryId);
    this.assertEntryTeamScope(entry.teamId, actor, memberships);
    await this.athletesService.assertRegistrationWindowOpenIfTeamManager(
      eventId,
      actor,
      memberships,
    );
    await this.athletesService.assertAthleteBelongsToTeam(eventId, entry.teamId, input.athleteId);

    const division = await this.sportsDivisionsService.getDivisionById(eventId, entry.divisionId);
    const sport = await this.sportsDivisionsService.getSportById(eventId, division.sportId);

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      // Acquire row-level lock on parent entry to serialize concurrent quota checks (DEC-DB-004)
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM entries WHERE id = ${entryId}::uuid FOR UPDATE`;
      }

      const duplicate = await tx.entryAthlete.findFirst({
        where: { eventId, entryId, athleteId: input.athleteId },
        select: { id: true },
      });
      if (duplicate) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'This athlete is already assigned to this entry roster',
        });
      }

      if (sport.maxAthletesPerTeam !== null) {
        const activeCount = await tx.entryAthlete.count({
          where: { eventId, entryId, status: EntryAthleteStatus.active },
        });
        if (activeCount >= sport.maxAthletesPerTeam) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: `Team roster quota reached: maximum ${sport.maxAthletesPerTeam} active athletes allowed for ${sport.name}`,
            details: [
              {
                field: 'athleteId',
                code: 'ROSTER_QUOTA_EXCEEDED',
                message: `Max ${sport.maxAthletesPerTeam} active athletes`,
              },
            ],
          });
        }
      }

      const row = await tx.entryAthlete.create({
        data: {
          eventId,
          entryId,
          athleteId: input.athleteId,
          roleInEntry: input.roleInEntry ?? null,
          status: EntryAthleteStatus.active,
        },
        include: {
          athlete: {
            select: {
              id: true,
              teamId: true,
              studentCode: true,
              fullName: true,
              isVerified: true,
            },
          },
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_ATHLETE_ADDED,
        actorUserId: actor.id,
        targetTable: 'entry_athletes',
        targetId: row.id,
        newValue: {
          entryId,
          athleteId: input.athleteId,
          roleInEntry: row.roleInEntry,
          status: row.status,
        },
        metadata,
      });

      return row;
    });

    return this.mapEntryAthlete(created as EntryAthleteWithAthlete);
  }

  async updateEntryAthlete(
    eventId: string,
    entryId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: UpdateEntryAthleteInput,
    metadata?: RequestMetadata,
  ): Promise<EntryAthleteItem> {
    const entry = await this.getEntryById(eventId, entryId);
    this.assertEntryTeamScope(entry.teamId, actor, memberships);
    await this.athletesService.assertRegistrationWindowOpenIfTeamManager(
      eventId,
      actor,
      memberships,
    );

    const division = await this.sportsDivisionsService.getDivisionById(eventId, entry.divisionId);
    const sport = await this.sportsDivisionsService.getSportById(eventId, division.sportId);

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM entries WHERE id = ${entryId}::uuid FOR UPDATE`;
      }

      const existing = await tx.entryAthlete.findFirst({
        where: { eventId, entryId, athleteId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ENTRY_ATHLETE_NOT_FOUND',
          message: 'Athlete is not assigned to this entry roster',
        });
      }

      const reActivating =
        input.status === EntryAthleteStatus.active && existing.status !== EntryAthleteStatus.active;
      if (reActivating && sport.maxAthletesPerTeam !== null) {
        const activeCount = await tx.entryAthlete.count({
          where: { eventId, entryId, status: EntryAthleteStatus.active },
        });
        if (activeCount >= sport.maxAthletesPerTeam) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: `Team roster quota reached: maximum ${sport.maxAthletesPerTeam} active athletes allowed`,
            details: [
              {
                field: 'status',
                code: 'ROSTER_QUOTA_EXCEEDED',
                message: `Max ${sport.maxAthletesPerTeam} active athletes`,
              },
            ],
          });
        }
      }

      const row = await tx.entryAthlete.update({
        where: { id: existing.id },
        data: {
          ...(input.roleInEntry !== undefined ? { roleInEntry: input.roleInEntry } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
        include: {
          athlete: {
            select: {
              id: true,
              teamId: true,
              studentCode: true,
              fullName: true,
              isVerified: true,
            },
          },
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_ATHLETE_UPDATED,
        actorUserId: actor.id,
        targetTable: 'entry_athletes',
        targetId: row.id,
        oldValue: { roleInEntry: existing.roleInEntry, status: existing.status },
        newValue: { roleInEntry: row.roleInEntry, status: row.status },
        metadata,
      });

      return row;
    });

    return this.mapEntryAthlete(updated as EntryAthleteWithAthlete);
  }

  async removeEntryAthlete(
    eventId: string,
    entryId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    metadata?: RequestMetadata,
  ): Promise<{ removed: true; entryId: string; athleteId: string }> {
    const entry = await this.getEntryById(eventId, entryId);
    this.assertEntryTeamScope(entry.teamId, actor, memberships);
    await this.athletesService.assertRegistrationWindowOpenIfTeamManager(
      eventId,
      actor,
      memberships,
    );

    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.entryAthlete.findFirst({
        where: { eventId, entryId, athleteId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ENTRY_ATHLETE_NOT_FOUND',
          message: 'Athlete is not assigned to this entry roster',
        });
      }

      const checkedInCount = await tx.matchRoster.count({
        where: { eventId, entryId, athleteId },
      });
      if (checkedInCount > 0) {
        throw new ConflictException({
          code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
          message:
            'Cannot remove athlete from roster after match check-in; mark status as withdrawn instead',
        });
      }

      await tx.entryAthlete.delete({ where: { id: existing.id } });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_ATHLETE_REMOVED,
        actorUserId: actor.id,
        targetTable: 'entry_athletes',
        targetId: existing.id,
        oldValue: { entryId, athleteId },
        metadata,
      });
    });

    return { removed: true, entryId, athleteId };
  }

  async listPublicEntriesByDivision(slug: string, divisionId: string): Promise<EntryItem[]> {
    const event = await this.prisma.platform.event.findUnique({
      where: { slug: slug.trim().toLowerCase() },
      select: { id: true, isPublic: true, status: true },
    });

    if (
      !event ||
      !event.isPublic ||
      (event.status !== EventStatus.active && event.status !== EventStatus.archived)
    ) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Public event not found',
      });
    }

    await this.sportsDivisionsService.getDivisionById(event.id, divisionId);

    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.entry.findMany({
        where: { eventId: event.id, divisionId },
        include: { team: true },
        orderBy: [{ seedNumber: 'asc' }, { groupName: 'asc' }, { createdAt: 'asc' }],
      }),
    );

    return rows.map((row) => this.mapEntry(row, row.team));
  }

  private assertEntryTeamScope(
    teamId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): void {
    if (
      actor.isSuperAdmin ||
      memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN)
    ) {
      return;
    }

    const ownsTeam = memberships.some(
      (m) => m.isActive && m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId === teamId,
    );
    if (!ownsTeam) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You do not have team manager permissions for this entry team',
      });
    }
  }

  private mapEntry(entry: Entry, team?: Team): EntryItem {
    return {
      id: entry.id,
      eventId: entry.eventId,
      divisionId: entry.divisionId,
      teamId: entry.teamId,
      athleteId: entry.athleteId,
      groupName: entry.groupName,
      seedNumber: entry.seedNumber,
      status: entry.status,
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
      ...(team
        ? {
            team: {
              id: team.id,
              name: team.name,
              shortName: team.shortName,
              colorHex: team.colorHex,
              logoUrl: team.logoUrl,
            },
          }
        : {}),
    };
  }

  private mapEntryAthlete(row: EntryAthleteWithAthlete): EntryAthleteItem {
    return {
      id: row.id,
      eventId: row.eventId,
      entryId: row.entryId,
      athleteId: row.athleteId,
      roleInEntry: row.roleInEntry,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      athlete: {
        id: row.athlete.id,
        teamId: row.athlete.teamId,
        studentCode: row.athlete.studentCode,
        fullName: row.athlete.fullName,
        isVerified: row.athlete.isVerified,
      },
    };
  }
}
