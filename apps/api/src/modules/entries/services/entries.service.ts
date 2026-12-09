import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  EntryStatus,
  EventStatus,
  SportCategory,
  type Entry,
  type Prisma,
  type Team,
} from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import { TeamsService } from '../../teams-athletes/services/teams.service';
import type { CreateEntryInput, ListEntriesQuery, UpdateEntryInput } from '../dto/entries.schemas';
import type { EntryItem } from '../interfaces/entries.interfaces';

/**
 * Maximum enrolled entries per division per NFR-06 & DEC-BIZ-016.
 */
export const MAX_ENTRIES_PER_DIVISION = 32;

export const ENTRY_AUDIT_ACTIONS = {
  ENTRY_CREATED: 'ENTRY_CREATED',
  ENTRY_UPDATED: 'ENTRY_UPDATED',
  ENTRY_DELETED: 'ENTRY_DELETED',
} as const;

/**
 * Entries Domain Service (FR-04.1, FR-14.2, BR-002, DEC-BIZ-001, NFR-06).
 *
 * Enforces:
 * - Cross-module tenant checks via SportsDivisionsService & TeamsService
 * - Team sport uniqueness (1 Entry per team per division in Phase 1 — DEC-BIZ-001)
 * - Division capacity guardrail (<= 32 entries per division — NFR-06)
 * - Unique seedNumber within a division
 * - ON DELETE RESTRICT when referenced by matches, rosters, or placements
 */
@Injectable()
export class EntriesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly sportsDivisionsService: SportsDivisionsService,
    private readonly teamsService: TeamsService,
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
        include: { team: true },
        orderBy: [{ seedNumber: 'asc' }, { groupName: 'asc' }, { createdAt: 'asc' }],
      }),
    );

    return rows.map((row) => this.mapEntry(row, row.team));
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
          athleteId: input.athleteId ?? null,
          groupName: input.groupName ?? null,
          seedNumber: input.seedNumber ?? null,
          status: input.status,
        },
        include: { team: true },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ENTRY_AUDIT_ACTIONS.ENTRY_CREATED,
        actorUserId: actor.id,
        targetTable: 'entries',
        targetId: entry.id,
        newValue: {
          divisionId,
          teamId: entry.teamId,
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
}
