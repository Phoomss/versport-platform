import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EntryStatus, EventStatus } from '@versport/database';
import type { ScoringConfigV1, TieBreakerRulesV1 } from '@versport/shared';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import type { resultAccess } from '../../tenant-context/competition-access';
import { STANDINGS_CACHE_KEY } from '../constants/matches-scoring.constants';
import { computeDivisionStandings } from '../domain/standings.domain';
import type { DivisionStandingsResponse } from '../interfaces/auto-scheduler.interfaces';

const STANDINGS_CACHE_TTL_SECONDS = 60;

/**
 * Round-Robin & Group Standings Service (FR-08.2, BR-003, RULE-02).
 *
 * Computes live division standings using the pure Multi-Way Tie-Breaker Engine,
 * cached in Redis under `versport:division:{divisionId}:standings` with auto-invalidation
 * whenever match results change or unlock cascades occur.
 */
@Injectable()
export class StandingsService {
  private readonly logger = new Logger(StandingsService.name);

  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly sportsDivisionsService: SportsDivisionsService,
  ) {}

  async getTenantStandings(
    eventId: string,
    divisionId: string,
    access: ReturnType<typeof resultAccess>,
  ) {
    if (access.fullResults) return this.getDivisionStandings(eventId, divisionId);
    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);
    const fullDivision = access.sportIds.includes(division.sportId);
    if (!fullDivision && !access.teamIds.length) throw new NotFoundException('Division not found');
    const table = await this.getDivisionStandings(eventId, divisionId);
    if (fullDivision) return table;
    const groups = table.groups
      .map((group) => ({
        ...group,
        rows: group.rows.filter((row) => access.teamIds.includes(row.teamId)),
      }))
      .filter((group) => group.rows.length > 0);
    if (!groups.length) throw new NotFoundException('Division not found');
    return { ...table, groups };
  }

  async getDivisionStandings(
    eventId: string,
    divisionId: string,
  ): Promise<DivisionStandingsResponse> {
    const cacheKey = STANDINGS_CACHE_KEY(divisionId);

    try {
      const cachedRaw = await this.redis.get(cacheKey);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as Omit<DivisionStandingsResponse, 'cached'>;
        if (parsed.eventId === eventId && parsed.divisionId === divisionId) {
          return { ...parsed, cached: true };
        }
      }
    } catch (error) {
      this.logger.warn(`Standings Redis read failed; computing live: ${(error as Error).message}`);
    }

    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);

    const { entries, matches } = await this.prisma.withTenant(eventId, async (tx) => {
      const [entryRows, matchRows] = await Promise.all([
        tx.entry.findMany({
          where: { eventId, divisionId, status: EntryStatus.active },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shortName: true,
                colorHex: true,
                logoUrl: true,
              },
            },
          },
          orderBy: [{ groupName: 'asc' }, { seedNumber: 'asc' }, { createdAt: 'asc' }],
        }),
        tx.match.findMany({
          where: { eventId, divisionId },
          include: {
            matchEntries: {
              select: {
                entryId: true,
                scoreNumeric: true,
                scoreDetail: true,
                outcome: true,
              },
            },
          },
        }),
      ]);

      return { entries: entryRows, matches: matchRows };
    });

    const groups = computeDivisionStandings({
      scoreType: division.scoreType,
      scoringConfig: division.scoringConfig as Partial<ScoringConfigV1> | null,
      tieBreakerRules: division.tieBreakerRules as Partial<TieBreakerRulesV1> | null,
      entries: entries.map((e) => ({
        entryId: e.id,
        teamId: e.teamId,
        teamName: e.team.name,
        shortName: e.team.shortName,
        colorHex: e.team.colorHex,
        logoUrl: e.team.logoUrl,
        groupName: e.groupName,
      })),
      matches: matches.map((m) => ({
        id: m.id,
        groupName: m.groupName,
        isBye: m.isBye,
        status: m.status,
        resultStatus: m.resultStatus,
        entries: m.matchEntries.map((me) => ({
          entryId: me.entryId,
          scoreNumeric:
            me.scoreNumeric !== null && me.scoreNumeric !== undefined
              ? Number(me.scoreNumeric)
              : null,
          scoreDetail:
            me.scoreDetail && typeof me.scoreDetail === 'object'
              ? (me.scoreDetail as Record<string, unknown>)
              : null,
          outcome: me.outcome,
        })),
      })),
    });

    const payload: Omit<DivisionStandingsResponse, 'cached'> = {
      eventId,
      divisionId,
      divisionName: division.name,
      format: division.format,
      calculatedAt: new Date().toISOString(),
      groups,
    };

    try {
      await this.redis.set(cacheKey, JSON.stringify(payload), STANDINGS_CACHE_TTL_SECONDS);
    } catch (error) {
      this.logger.warn(`Standings Redis write failed: ${(error as Error).message}`);
    }

    return { ...payload, cached: false };
  }

  async getPublicDivisionStandings(
    slug: string,
    divisionId: string,
  ): Promise<DivisionStandingsResponse> {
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

    return this.getDivisionStandings(event.id, divisionId);
  }
}
