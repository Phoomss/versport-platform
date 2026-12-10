import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { EntryStatus, generateUuidV7, MatchStatus, ResultStatus } from '@versport/database';
import { ERROR_CODES, type QualificationConfigV1 } from '@versport/shared';
import { randomBytes } from 'node:crypto';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import { VenuesService } from '../../venues/services/venues.service';
import { MATCH_AUDIT_ACTIONS, STANDINGS_CACHE_KEY } from '../constants/matches-scoring.constants';
import {
  type AutoSchedulePlanResult,
  generateAutoSchedulePlan,
  type PlannedMatch,
} from '../domain/auto-scheduler.domain';
import type { AutoScheduleInput } from '../dto/auto-scheduler.schemas';
import type {
  AutoScheduleCommitResponse,
  AutoSchedulePreviewResponse,
  SerializedPlannedMatch,
} from '../interfaces/auto-scheduler.interfaces';

/**
 * Auto-Scheduler Service (FR-05.3, BR-004, DEC-BIZ-004, PERM-SCH-01).
 *
 * Provides:
 * - `previewAutoSchedule`: Dry-run without mutating DB; returns 422 with exact unscheduled matches
 *   if venue time windows are insufficient.
 * - `commitAutoSchedule`: Persists the entire bracket/schedule in a single ACID transaction.
 */
@Injectable()
export class AutoSchedulerService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly auditService: AuditService,
    private readonly sportsDivisionsService: SportsDivisionsService,
    private readonly venuesService: VenuesService,
  ) {}

  async previewAutoSchedule(
    eventId: string,
    divisionId: string,
    input: AutoScheduleInput,
  ): Promise<AutoSchedulePreviewResponse> {
    const plan = await this.buildPlan(eventId, divisionId, input);
    this.assertAllMatchesScheduled(plan);

    return {
      divisionId,
      format: plan.format,
      totalMatches: plan.totalMatches,
      playableMatches: plan.playableMatches,
      byeMatches: plan.byeMatches,
      groupAssignments: plan.groupAssignments,
      matches: plan.matches.map((m) => this.serializeMatch(m)),
    };
  }

  async commitAutoSchedule(
    eventId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    input: AutoScheduleInput,
    metadata?: RequestMetadata,
  ): Promise<AutoScheduleCommitResponse> {
    // Fast-fail conflict check before running the constraint solver
    const preCheckExisting = await this.prisma.withTenant(eventId, (tx) =>
      tx.match.findMany({
        where: { eventId, divisionId },
        select: { id: true, status: true, resultStatus: true },
      }),
    );
    this.assertCanCommitOverExisting(preCheckExisting, input.replaceExisting);

    const plan = await this.buildPlan(eventId, divisionId, input);
    this.assertAllMatchesScheduled(plan);

    // Pre-assign UUIDv7 for every planned match so FK links can be created deterministically
    const tempKeyToMatchId = new Map<string, string>();
    for (const m of plan.matches) {
      tempKeyToMatchId.set(m.tempKey, generateUuidV7());
    }

    const createdMatchIds = await this.prisma.withTenant(eventId, async (tx) => {
      const existingMatches = await tx.match.findMany({
        where: { eventId, divisionId },
        select: { id: true, status: true, resultStatus: true },
      });

      this.assertCanCommitOverExisting(existingMatches, input.replaceExisting);

      if (existingMatches.length > 0) {
        const existingIds = existingMatches.map((m) => m.id);
        await tx.matchEntry.deleteMany({
          where: { eventId, matchId: { in: existingIds } },
        });
        await tx.match.deleteMany({
          where: { eventId, id: { in: existingIds } },
        });
      }

      // Persist snake-seeded group assignments for group_knockout
      for (const assignment of plan.groupAssignments) {
        await tx.entry.update({
          where: { id: assignment.entryId },
          data: { groupName: assignment.groupName },
        });
      }

      // Insert matches in descending round order (Final -> Round 1) so FK nextMatchId/loserNextMatchId
      // always targets an already-inserted row inside the ACID transaction
      const insertOrder = [...plan.matches].sort(
        (a, b) => b.roundNumber - a.roundNumber || b.matchNumber - a.matchNumber,
      );

      for (const planned of insertOrder) {
        const matchId = tempKeyToMatchId.get(planned.tempKey)!;
        const nextMatchId = planned.nextMatchTempKey
          ? (tempKeyToMatchId.get(planned.nextMatchTempKey) ?? null)
          : null;
        const loserNextMatchId = planned.loserNextMatchTempKey
          ? (tempKeyToMatchId.get(planned.loserNextMatchTempKey) ?? null)
          : null;

        await tx.match.create({
          data: {
            id: matchId,
            eventId,
            divisionId,
            venueId: planned.venueId,
            roundNumber: planned.roundNumber,
            matchNumber: planned.matchNumber,
            stage: planned.stage,
            groupName: planned.groupName,
            startAt: planned.startAt,
            durationMinutes: planned.durationMinutes,
            scheduledEndAt: planned.scheduledEndAt,
            status: planned.status,
            isBye: planned.isBye,
            nextMatchId,
            nextSlot: planned.nextSlot,
            loserNextMatchId,
            loserNextSlot: planned.loserNextSlot,
            resultStatus: planned.resultStatus,
            obsOverlayToken: randomBytes(32).toString('hex'),
          },
        });
      }

      // Create match_entries for all assigned slots
      for (const planned of plan.matches) {
        const matchId = tempKeyToMatchId.get(planned.tempKey)!;
        for (const slot of planned.slots) {
          await tx.matchEntry.create({
            data: {
              eventId,
              matchId,
              entryId: slot.entryId,
              slot: slot.slot,
            },
          });
        }
      }

      const ids = plan.matches.map((m) => tempKeyToMatchId.get(m.tempKey)!);
      await this.auditService.recordTenantTx(tx, eventId, {
        action: MATCH_AUDIT_ACTIONS.MATCH_AUTO_SCHEDULE_COMMITTED,
        actorUserId: actor.id,
        targetTable: 'divisions',
        targetId: divisionId,
        newValue: {
          format: plan.format,
          totalMatches: plan.totalMatches,
          playableMatches: plan.playableMatches,
          byeMatches: plan.byeMatches,
          replacedExisting: existingMatches.length > 0,
        },
        metadata,
      });

      return ids;
    });

    await this.redis.del(STANDINGS_CACHE_KEY(divisionId)).catch(() => 0);

    return {
      committed: true,
      divisionId,
      format: plan.format,
      totalMatches: plan.totalMatches,
      playableMatches: plan.playableMatches,
      byeMatches: plan.byeMatches,
      groupAssignments: plan.groupAssignments,
      createdMatchIds,
      matches: plan.matches.map((m) => this.serializeMatch(m, tempKeyToMatchId.get(m.tempKey))),
    };
  }

  private async buildPlan(
    eventId: string,
    divisionId: string,
    input: AutoScheduleInput,
  ): Promise<AutoSchedulePlanResult> {
    const division = await this.sportsDivisionsService.getDivisionById(eventId, divisionId);
    const sport = await this.sportsDivisionsService.getSportById(eventId, division.sportId);

    // Verify all referenced venues belong to this event
    const uniqueVenueIds = Array.from(new Set(input.venueWindows.map((w) => w.venueId)));
    for (const venueId of uniqueVenueIds) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, venueId);
    }

    const { entries, existingScheduledMatches } = await this.prisma.withTenant(
      eventId,
      async (tx) => {
        const [activeEntries, eventMatches] = await Promise.all([
          tx.entry.findMany({
            where: { eventId, divisionId, status: EntryStatus.active },
            include: { team: { select: { id: true, name: true } } },
            orderBy: [{ seedNumber: 'asc' }, { createdAt: 'asc' }],
          }),
          tx.match.findMany({
            where: {
              eventId,
              startAt: { not: null },
              status: { notIn: [MatchStatus.cancelled, MatchStatus.postponed] },
              ...(input.replaceExisting ? { divisionId: { not: divisionId } } : {}),
            },
            select: {
              id: true,
              venueId: true,
              startAt: true,
              durationMinutes: true,
              matchEntries: { select: { entry: { select: { teamId: true } } } },
            },
          }),
        ]);

        return {
          entries: activeEntries.map((e) => ({
            entryId: e.id,
            teamId: e.teamId,
            teamName: e.team.name,
            seedNumber: e.seedNumber,
            groupName: e.groupName,
          })),
          existingScheduledMatches: eventMatches
            .filter((m) => m.startAt !== null)
            .map((m) => ({
              id: m.id,
              venueId: m.venueId,
              startAt: m.startAt!,
              durationMinutes: m.durationMinutes,
              teamIds: m.matchEntries.map((me) => me.entry.teamId),
            })),
        };
      },
    );

    if (entries.length < 2) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'At least 2 active entries are required to auto-schedule a division',
        details: [{ field: 'divisionId', message: `Found ${entries.length} active entries` }],
      });
    }

    const durationMinutes = input.durationMinutes ?? sport.defaultMatchDurationMin ?? 60;

    return generateAutoSchedulePlan({
      format: division.format,
      thirdPlaceRule: division.thirdPlaceRule,
      qualificationConfig: division.qualificationConfig as Partial<QualificationConfigV1> | null,
      entries,
      durationMinutes,
      minRestMinutes: input.minRestMinutes,
      venueWindows: input.venueWindows,
      existingScheduledMatches,
      doubleRoundRobin: input.doubleRoundRobin,
    });
  }

  private assertCanCommitOverExisting(
    existingMatches: Array<{ id: string; status: MatchStatus; resultStatus: ResultStatus }>,
    replaceExisting: boolean,
  ): void {
    if (existingMatches.length === 0) {
      return;
    }

    if (!replaceExisting) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT_DUPLICATE,
        message:
          'Division already has scheduled matches; pass replaceExisting=true to regenerate unstarted schedule',
      });
    }

    const hasStartedOrScored = existingMatches.some(
      (m) => m.status !== MatchStatus.scheduled || m.resultStatus !== ResultStatus.pending,
    );
    if (hasStartedOrScored) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message:
          'Cannot replace division schedule because one or more matches have already started or been scored',
      });
    }
  }

  private assertAllMatchesScheduled(plan: AutoSchedulePlanResult): void {
    if (plan.unscheduledMatches.length > 0) {
      throw new UnprocessableEntityException({
        code: 'INSUFFICIENT_SCHEDULE_SLOTS',
        message: `Unable to schedule ${plan.unscheduledMatches.length} of ${plan.playableMatches} playable matches within the provided venue windows`,
        details: plan.unscheduledMatches.map((u) => ({
          field: 'venueWindows',
          code: 'UNSCHEDULED_MATCH',
          message: `${u.tempKey} (${u.stage}, Round ${u.roundNumber}): ${u.reason}`,
        })),
      });
    }
  }

  private serializeMatch(m: PlannedMatch, matchId?: string): SerializedPlannedMatch {
    return {
      tempKey: m.tempKey,
      ...(matchId ? { matchId } : {}),
      roundNumber: m.roundNumber,
      matchNumber: m.matchNumber,
      stage: m.stage,
      groupName: m.groupName,
      isBye: m.isBye,
      status: m.status,
      resultStatus: m.resultStatus,
      nextMatchTempKey: m.nextMatchTempKey,
      nextSlot: m.nextSlot,
      loserNextMatchTempKey: m.loserNextMatchTempKey,
      loserNextSlot: m.loserNextSlot,
      venueId: m.venueId,
      startAt: m.startAt ? m.startAt.toISOString() : null,
      scheduledEndAt: m.scheduledEndAt ? m.scheduledEndAt.toISOString() : null,
      durationMinutes: m.durationMinutes,
      slots: m.slots,
    };
  }
}
