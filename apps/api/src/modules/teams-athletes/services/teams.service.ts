import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventStatus, type Prisma, type Team } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import type { CreateTeamInput, ListTeamsQuery, UpdateTeamInput } from '../dto/teams.schemas';
import type { PaginatedTeams, TeamItem } from '../interfaces/teams.interfaces';

export const TEAM_AUDIT_ACTIONS = {
  TEAM_CREATED: 'TEAM_CREATED',
  TEAM_UPDATED: 'TEAM_UPDATED',
  TEAM_DELETED: 'TEAM_DELETED',
  TEAM_LOGO_UPLOADED: 'TEAM_LOGO_UPLOADED',
} as const;

/**
 * Teams Domain Service (FR-04.1, PERM-TEAM-01, PERM-PUB-01).
 */
@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
  ) {}

  async listTeams(eventId: string, query: ListTeamsQuery): Promise<PaginatedTeams> {
    const where: Prisma.TeamWhereInput = { eventId };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { shortName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.team.findMany({
          where,
          orderBy: { name: 'asc' },
          skip,
          take: query.limit,
        }),
        tx.team.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapTeam(row)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getTeamById(eventId: string, teamId: string): Promise<TeamItem> {
    const team = await this.prisma.withTenant(eventId, (tx) =>
      tx.team.findFirst({ where: { id: teamId, eventId } }),
    );
    if (!team) {
      throw new NotFoundException({
        code: 'TEAM_NOT_FOUND',
        message: 'Team not found in this event',
      });
    }
    return this.mapTeam(team);
  }

  /**
   * Public Service Interface (SRS 02 §2.4, Layer 4.5 ObjectTenantGuard):
   * Used by EntriesModule and MatchesScoringModule to validate cross-tenant team references.
   */
  async assertTeamBelongsToEvent(eventId: string, teamId: string): Promise<void> {
    const team = await this.prisma.withTenant(eventId, (tx) =>
      tx.team.findFirst({
        where: { id: teamId, eventId },
        select: { id: true, eventId: true },
      }),
    );
    if (!team || team.eventId !== eventId) {
      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Team does not belong to this event',
      });
    }
  }

  async createTeam(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateTeamInput,
    metadata?: RequestMetadata,
  ): Promise<TeamItem> {
    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.team.findFirst({
        where: { eventId, name: input.name },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: `Team name '${input.name}' already exists in this event`,
        });
      }

      const team = await tx.team.create({
        data: {
          eventId,
          name: input.name,
          shortName: input.shortName ?? null,
          colorHex: input.colorHex ?? null,
          logoUrl: input.logoUrl ?? null,
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: TEAM_AUDIT_ACTIONS.TEAM_CREATED,
        actorUserId: actor.id,
        targetTable: 'teams',
        targetId: team.id,
        newValue: {
          name: team.name,
          shortName: team.shortName,
          colorHex: team.colorHex,
        },
        metadata,
      });

      return team;
    });

    return this.mapTeam(created);
  }

  async updateTeam(
    eventId: string,
    teamId: string,
    actor: AuthenticatedUser,
    input: UpdateTeamInput,
    metadata?: RequestMetadata,
  ): Promise<TeamItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.team.findFirst({ where: { id: teamId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'TEAM_NOT_FOUND',
          message: 'Team not found in this event',
        });
      }

      if (input.name && input.name !== existing.name) {
        const dup = await tx.team.findFirst({
          where: { eventId, name: input.name, id: { not: teamId } },
          select: { id: true },
        });
        if (dup) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Team name '${input.name}' already exists in this event`,
          });
        }
      }

      const team = await tx.team.update({
        where: { id: teamId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.shortName !== undefined ? { shortName: input.shortName } : {}),
          ...(input.colorHex !== undefined ? { colorHex: input.colorHex } : {}),
          ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: TEAM_AUDIT_ACTIONS.TEAM_UPDATED,
        actorUserId: actor.id,
        targetTable: 'teams',
        targetId: teamId,
        oldValue: {
          name: existing.name,
          shortName: existing.shortName,
          colorHex: existing.colorHex,
        },
        newValue: {
          name: team.name,
          shortName: team.shortName,
          colorHex: team.colorHex,
        },
        metadata,
      });

      return team;
    });

    return this.mapTeam(updated);
  }

  async uploadTeamLogo(
    eventId: string,
    teamId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<TeamItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Team logo image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.getTeamById(eventId, teamId);

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: 'teams/logos',
        eventId,
      },
      async (uploaded) => {
        const logoUrl = uploaded.publicUrl ?? uploaded.key;

        const updated = await this.prisma.withTenant(eventId, async (tx) => {
          const team = await tx.team.update({
            where: { id: teamId },
            data: { logoUrl },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: TEAM_AUDIT_ACTIONS.TEAM_LOGO_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'teams',
            targetId: teamId,
            newValue: { key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return team;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'teams',
            targetId: teamId,
            targetColumn: 'logo_url',
            maxSizeKb: 300,
          });
        }

        return this.mapTeam(updated);
      },
    );
  }

  async deleteTeam(
    eventId: string,
    teamId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ deleted: true; teamId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.team.findFirst({ where: { id: teamId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'TEAM_NOT_FOUND',
          message: 'Team not found in this event',
        });
      }

      const [entryCount, athleteCount, membershipCount] = await Promise.all([
        tx.entry.count({ where: { eventId, teamId } }),
        tx.athlete.count({ where: { eventId, teamId } }),
        tx.eventMembership.count({ where: { eventId, teamId } }),
      ]);

      if (entryCount > 0 || athleteCount > 0 || membershipCount > 0) {
        throw new ConflictException({
          code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
          message:
            'Cannot delete team because it is referenced by entries, athletes, or memberships (ON DELETE RESTRICT)',
        });
      }

      await tx.team.delete({ where: { id: teamId } });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: TEAM_AUDIT_ACTIONS.TEAM_DELETED,
        actorUserId: actor.id,
        targetTable: 'teams',
        targetId: teamId,
        oldValue: { name: existing.name },
        metadata,
      });
    });

    return { deleted: true, teamId };
  }

  async listPublicTeamsBySlug(slug: string): Promise<TeamItem[]> {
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

    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.team.findMany({
        where: { eventId: event.id },
        orderBy: { name: 'asc' },
      }),
    );

    return rows.map((row) => this.mapTeam(row));
  }

  private mapTeam(team: Team): TeamItem {
    return {
      id: team.id,
      eventId: team.eventId,
      name: team.name,
      shortName: team.shortName,
      colorHex: team.colorHex,
      logoUrl: team.logoUrl,
      createdAt: team.createdAt.toISOString(),
      updatedAt: team.updatedAt.toISOString(),
    };
  }
}
