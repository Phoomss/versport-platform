import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CertificateStatus,
  EventStatus,
  MatchStatus,
  ResultStatus,
  type Placement,
  type Team,
} from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { resultAccess } from '../../tenant-context/competition-access';
import { MEDAL_CACHE_KEY } from '../../matches-scoring/constants/matches-scoring.constants';
import { RealtimePublisherService } from '../../realtime/services/realtime-publisher.service';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import { computeOlympicMedalTally, validateDivisionPlacements } from '../domain/medal-tally.domain';
import type { UpsertDivisionPlacementsInput } from '../dto/placements.schemas';
import type { EventMedalTallyResponse, PlacementItem } from '../interfaces/placements.interfaces';

const MEDAL_TALLY_CACHE_TTL_SECONDS = 60;

export const PLACEMENT_AUDIT_ACTIONS = {
  PLACEMENTS_RECORDED: 'PLACEMENTS_RECORDED',
} as const;

type PlacementWithEntryTeam = Placement & {
  entry?: { team?: Team | null } | null;
};

/**
 * Placements & Dynamic Olympic Medal Tally Service (FR-08.3, RULE-02, BR-004, PERM-PLC-01).
 */
@Injectable()
export class PlacementsService {
  private readonly logger = new Logger(PlacementsService.name);

  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly auditService: AuditService,
    private readonly sportsDivisionsService: SportsDivisionsService,
    @Optional() private readonly realtimePublisher?: RealtimePublisherService,
  ) {}

  async listDivisionPlacements(
    eventId: string,
    divisionId: string,
    access?: ReturnType<typeof resultAccess>,
  ): Promise<PlacementItem[]> {
    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);
    const restrictTeams =
      access && !access.fullResults && !access.sportIds.includes(division.sportId);

    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.placement.findMany({
        where: {
          eventId,
          divisionId,
          ...(restrictTeams ? { entry: { teamId: { in: access.teamIds } } } : {}),
        },
        include: { entry: { include: { team: true } } },
        orderBy: [{ rank: 'asc' }, { createdAt: 'asc' }],
      }),
    );

    return rows.map((row) => this.mapPlacement(row as PlacementWithEntryTeam));
  }

  async upsertDivisionPlacements(
    eventId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    input: UpsertDivisionPlacementsInput,
    metadata?: RequestMetadata,
  ): Promise<PlacementItem[]> {
    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);

    // Pure domain validation: rank <-> medal consistency & single/shared 3rd place rule
    validateDivisionPlacements(division.thirdPlaceRule, input.placements);

    const saved = await this.prisma.withTenant(eventId, async (tx) => {
      // FR-08.3: Division must be finalized (all non-cancelled matches must be `official`)
      const totalMatches = await tx.match.count({
        where: { eventId, divisionId, status: { not: MatchStatus.cancelled } },
      });
      if (totalMatches === 0) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Cannot record placements for a division with no active matches',
        });
      }

      const unofficialMatches = await tx.match.count({
        where: {
          eventId,
          divisionId,
          status: { not: MatchStatus.cancelled },
          resultStatus: { not: ResultStatus.official },
        },
      });
      if (unofficialMatches > 0) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: `Cannot record placements while ${unofficialMatches} match(es) are not yet official`,
        });
      }

      // Verify all entryIds belong to this division
      for (const item of input.placements) {
        const entry = await tx.entry.findFirst({
          where: { id: item.entryId, eventId, divisionId },
          select: { id: true },
        });
        if (!entry) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: `Entry '${item.entryId}' does not belong to this division`,
            details: [{ field: 'entryId', message: 'Invalid division entry' }],
          });
        }
      }

      const existing = await tx.placement.findMany({
        where: { eventId, divisionId },
      });
      const existingByEntryId = new Map(existing.map((p) => [p.entryId, p]));
      const incomingEntryIds = new Set(input.placements.map((p) => p.entryId));

      // Remove placements omitted from payload ONLY if no active E-Certificates reference them
      const toRemove = existing.filter((p) => !incomingEntryIds.has(p.entryId));
      if (toRemove.length > 0) {
        const removeIds = toRemove.map((p) => p.id);
        const activeCertCount = await tx.certificate.count({
          where: {
            eventId,
            placementId: { in: removeIds },
            status: CertificateStatus.active,
          },
        });
        if (activeCertCount > 0) {
          throw new ConflictException({
            code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
            message:
              'Cannot remove placement with active E-Certificates; revoke certificates or unlock match first',
          });
        }
        await tx.placement.deleteMany({ where: { eventId, id: { in: removeIds } } });
      }

      // Upsert each placement
      for (const item of input.placements) {
        const prev = existingByEntryId.get(item.entryId);
        if (prev) {
          await tx.placement.update({
            where: { id: prev.id },
            data: {
              rank: item.rank,
              medalType: item.medalType,
              points: item.points,
            },
          });
        } else {
          await tx.placement.create({
            data: {
              eventId,
              divisionId,
              entryId: item.entryId,
              rank: item.rank,
              medalType: item.medalType,
              points: item.points,
            },
          });
        }
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: PLACEMENT_AUDIT_ACTIONS.PLACEMENTS_RECORDED,
        actorUserId: actor.id,
        targetTable: 'placements',
        targetId: divisionId,
        oldValue: {
          placements: existing.map((p) => ({
            entryId: p.entryId,
            rank: p.rank,
            medalType: p.medalType,
            points: p.points,
          })),
        },
        newValue: { placements: input.placements },
        metadata,
      });

      return tx.placement.findMany({
        where: { eventId, divisionId },
        include: { entry: { include: { team: true } } },
        orderBy: [{ rank: 'asc' }, { createdAt: 'asc' }],
      });
    });

    await this.invalidateMedalCache(eventId);
    this.realtimePublisher?.emitMedalUpdated({
      eventId,
      divisionId,
      reason: 'placements_recorded',
      emittedAt: new Date().toISOString(),
    });
    return saved.map((row) => this.mapPlacement(row as PlacementWithEntryTeam));
  }

  /**
   * Computes or serves cached Olympic Medal Tally for an event (RULE-02, FR-08.3).
   */
  async getEventMedalTally(eventId: string): Promise<EventMedalTallyResponse> {
    const cacheKey = MEDAL_CACHE_KEY(eventId);

    try {
      const cachedRaw = await this.redis.get(cacheKey);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as Omit<EventMedalTallyResponse, 'cached'>;
        return { ...parsed, cached: true };
      }
    } catch (error) {
      this.logger.warn(
        `Medal tally Redis read failed; computing live: ${(error as Error).message}`,
      );
    }

    const { teams, placements } = await this.prisma.withTenant(eventId, async (tx) => {
      const [teamRows, placementRows] = await Promise.all([
        tx.team.findMany({
          where: { eventId },
          select: { id: true, name: true, shortName: true, colorHex: true, logoUrl: true },
        }),
        tx.placement.findMany({
          where: { eventId },
          include: { entry: { select: { teamId: true } } },
        }),
      ]);
      return { teams: teamRows, placements: placementRows };
    });

    const standings = computeOlympicMedalTally(
      teams,
      placements.map((p) => ({
        teamId: p.entry.teamId,
        medalType: p.medalType,
        points: p.points,
      })),
    );

    const payload = {
      eventId,
      calculatedAt: new Date().toISOString(),
      standings,
    };

    try {
      await this.redis.set(cacheKey, JSON.stringify(payload), MEDAL_TALLY_CACHE_TTL_SECONDS);
    } catch (error) {
      this.logger.warn(`Medal tally Redis write failed: ${(error as Error).message}`);
    }

    return { ...payload, cached: false };
  }

  async getPublicMedalTallyBySlug(slug: string): Promise<EventMedalTallyResponse> {
    const event = await this.resolvePublicEvent(slug);
    return this.getEventMedalTally(event.id);
  }

  async listPublicDivisionPlacements(slug: string, divisionId: string): Promise<PlacementItem[]> {
    const event = await this.resolvePublicEvent(slug);
    return this.listDivisionPlacements(event.id, divisionId);
  }

  async invalidateMedalCache(eventId: string): Promise<void> {
    await this.redis.del(MEDAL_CACHE_KEY(eventId)).catch(() => undefined);
  }

  private async resolvePublicEvent(slug: string): Promise<{ id: string }> {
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

    return { id: event.id };
  }

  private mapPlacement(row: PlacementWithEntryTeam): PlacementItem {
    return {
      id: row.id,
      eventId: row.eventId,
      divisionId: row.divisionId,
      entryId: row.entryId,
      teamId: row.entry?.team?.id,
      teamName: row.entry?.team?.name,
      teamShortName: row.entry?.team?.shortName ?? null,
      teamColorHex: row.entry?.team?.colorHex ?? null,
      rank: row.rank,
      medalType: row.medalType,
      points: row.points,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
