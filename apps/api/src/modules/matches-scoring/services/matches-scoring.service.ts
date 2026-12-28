import {
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  NotFoundException,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CertificateStatus,
  EventStatus,
  DivisionFormat,
  MatchOutcome,
  MatchStatus,
  ResultStatus,
  ThirdPlaceRule,
  type Division,
  type Match,
  type MatchEntry,
  type Prisma,
  type Team,
  type TransactionClient,
} from '@versport/database';
import { ERROR_CODES, EVENT_ROLES, type ScoringConfigV1 } from '@versport/shared';
import { randomBytes } from 'node:crypto';
import { IdempotencyService } from '../../../common/idempotency/idempotency.service';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import type { MatchRealtimeEventPayload } from '../../realtime/interfaces/realtime.interfaces';
import { RealtimePublisherService } from '../../realtime/services/realtime-publisher.service';
import { competitionAccess } from '../../tenant-context/competition-access';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import { VenuesService } from '../../venues/services/venues.service';
import {
  MATCH_AUDIT_ACTIONS,
  MEDAL_CACHE_KEY,
  STANDINGS_CACHE_KEY,
} from '../constants/matches-scoring.constants';
import {
  collectDownstreamMatchIds,
  computeCascadeImpactHash,
  hasBracketCycle,
  isMatchLockedForScorekeeper,
} from '../domain/bracket-graph.domain';
import { computeScheduledEndAt, findScheduleConflicts } from '../domain/schedule-conflict.domain';
import { evaluateMatchScores } from '../domain/score-validator.domain';
import type {
  CreateMatchInput,
  ListMatchesQuery,
  MatchExceptionInput,
  OfficializeMatchResultInput,
  SubmitMatchResultInput,
  SyncScoreBatchInput,
  UnlockMatchCascadeInput,
  UpdateLiveScoreInput,
  UpdateMatchInput,
  VerifyMatchResultInput,
} from '../dto/matches-scoring.schemas';
import type {
  MatchItem,
  ScoreBatchOperationOutcome,
  ScoreBatchSyncResult,
  UnlockCascadeResult,
  UnlockImpactPreview,
} from '../interfaces/matches-scoring.interfaces';

type MatchWithRelations = Match & {
  division?: Pick<
    Division,
    'id' | 'sportId' | 'format' | 'thirdPlaceRule' | 'scoreType' | 'scoringConfig'
  >;
  matchEntries?: Array<MatchEntry & { entry?: { team?: Team | null } | null }>;
};

/**
 * Matches & Scoring Core Engine Service
 * (FR-05.2, FR-05.4, FR-06.2, FR-08.1, FR-14.2, FR-15.1, FR-15.2, BR-002/004/006/007, RULE-03/04).
 */
@Injectable()
export class MatchesScoringService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly auditService: AuditService,
    private readonly idempotencyService: IdempotencyService,
    private readonly sportsDivisionsService: SportsDivisionsService,
    private readonly venuesService: VenuesService,
    @Optional() private readonly realtimePublisher?: RealtimePublisherService,
    @Optional() private readonly notificationsService?: NotificationsService,
  ) {}

  // ===========================================================================
  // Manual Schedule, Bracket Builder & Conflict Detection (FR-05.2, FR-14.2)
  // ===========================================================================

  async listTenantMatches(
    eventId: string,
    query: ListMatchesQuery,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<MatchItem[]> {
    const access = competitionAccess(eventId, actor, memberships);
    return this.listMatches(
      eventId,
      { ...this.buildMatchWhere(eventId, query), ...access.where },
      access.admin,
    );
  }

  async listTeamMatches(eventId: string, teamId: string): Promise<MatchItem[]> {
    return this.listMatches(eventId, this.buildMatchWhere(eventId, { teamId }), false);
  }

  private async listMatches(
    eventId: string,
    where: Prisma.MatchWhereInput,
    includeSecrets: boolean,
  ) {
    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.match.findMany({
        where,
        include: this.matchInclude(),
        orderBy: [{ startAt: 'asc' }, { roundNumber: 'asc' }, { matchNumber: 'asc' }],
      }),
    );
    return rows.map((row) => this.mapMatch(row as MatchWithRelations, includeSecrets));
  }

  async getTenantMatchById(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<MatchItem> {
    const access = competitionAccess(eventId, actor, memberships);
    const match = await this.prisma.withTenant(eventId, (tx) =>
      tx.match.findFirst({
        where: { id: matchId, eventId, ...access.where },
        include: this.matchInclude(),
      }),
    );
    if (!match) {
      throw new NotFoundException({
        code: 'MATCH_NOT_FOUND',
        message: 'Match not found in this event',
      });
    }
    return this.mapMatch(match as MatchWithRelations, access.admin);
  }

  async createMatch(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateMatchInput,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    await this.sportsDivisionsService.getDivisionById(eventId, input.divisionId);
    if (input.venueId) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, input.venueId);
    }

    const scheduledEndAt = computeScheduledEndAt(input.startAt ?? null, input.durationMinutes);
    const obsOverlayToken = this.generate256BitToken();

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      // Validate unique slots and verify all entries belong to this division
      const teamIds = await this.validateSlotEntries(tx, eventId, input.divisionId, input.entries);

      // Validate nextMatchId / loserNextMatchId same-division & acyclic DAG (FR-14.2)
      await this.validateBracketLinks(tx, eventId, input.divisionId, null, {
        nextMatchId: input.nextMatchId ?? null,
        loserNextMatchId: input.loserNextMatchId ?? null,
      });

      // Schedule Conflict Detection across venues and participating teams (BR-006)
      const conflicts = await this.detectConflictsInTx(tx, eventId, {
        venueId: input.venueId ?? null,
        startAt: input.startAt ?? null,
        durationMinutes: input.durationMinutes,
        status: input.status,
        teamIds,
      });

      if (conflicts.length > 0 && !input.overrideConflict) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_SCHEDULE,
          message: 'Schedule conflict detected for venue or participating team',
          details: conflicts.map((c) => ({
            field: c.type === 'venue' ? 'venueId' : 'entries',
            code: `CONFLICT_${c.type.toUpperCase()}`,
            message: `${c.type} overlap with match ${c.conflictingMatchId} (${c.startAt} - ${c.scheduledEndAt})`,
          })),
        });
      }

      const match = await tx.match.create({
        data: {
          eventId,
          divisionId: input.divisionId,
          venueId: input.venueId ?? null,
          roundNumber: input.roundNumber,
          matchNumber: input.matchNumber,
          stage: input.stage ?? null,
          groupName: input.groupName ?? null,
          startAt: input.startAt ?? null,
          durationMinutes: input.durationMinutes,
          scheduledEndAt,
          status: input.isBye ? MatchStatus.finished : input.status,
          isBye: input.isBye,
          nextMatchId: input.nextMatchId ?? null,
          nextSlot: input.nextSlot ?? null,
          loserNextMatchId: input.loserNextMatchId ?? null,
          loserNextSlot: input.loserNextSlot ?? null,
          resultStatus: input.isBye ? ResultStatus.official : ResultStatus.pending,
          obsOverlayToken,
        },
      });

      for (const slotEntry of input.entries) {
        await tx.matchEntry.create({
          data: {
            eventId,
            matchId: match.id,
            entryId: slotEntry.entryId,
            slot: slotEntry.slot,
            outcome: input.isBye ? MatchOutcome.bye : null,
          },
        });
      }

      // FR-08.1 / FR-14.2: Bye match auto-advances sole entry to nextMatchId/nextSlot immediately
      if (input.isBye && input.entries.length === 1 && input.nextMatchId && input.nextSlot) {
        await this.upsertSlotEntry(
          tx,
          eventId,
          input.nextMatchId,
          input.nextSlot,
          input.entries[0]!.entryId,
        );
      }

      if (conflicts.length > 0 && input.overrideConflict) {
        await this.auditService.recordTenantTx(tx, eventId, {
          action: MATCH_AUDIT_ACTIONS.MATCH_SCHEDULE_CONFLICT_OVERRIDDEN,
          actorUserId: actor.id,
          targetTable: 'matches',
          targetId: match.id,
          newValue: { conflicts },
          reason: input.overrideReason,
          metadata,
        });
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: MATCH_AUDIT_ACTIONS.MATCH_CREATED,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: match.id,
        newValue: {
          divisionId: match.divisionId,
          roundNumber: match.roundNumber,
          matchNumber: match.matchNumber,
          isBye: match.isBye,
        },
        metadata,
      });

      return tx.match.findFirst({
        where: { id: match.id, eventId },
        include: this.matchInclude(),
      });
    });

    return this.mapMatch(created as MatchWithRelations, true);
  }

  async updateMatch(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    input: UpdateMatchInput,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    if (input.venueId) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, input.venueId);
    }

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = (await tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      })) as MatchWithRelations | null;

      if (!existing) {
        throw new NotFoundException({
          code: 'MATCH_NOT_FOUND',
          message: 'Match not found in this event',
        });
      }

      const nextLinkId = input.nextMatchId !== undefined ? input.nextMatchId : existing.nextMatchId;
      const loserLinkId =
        input.loserNextMatchId !== undefined ? input.loserNextMatchId : existing.loserNextMatchId;

      await this.validateBracketLinks(tx, eventId, existing.divisionId, matchId, {
        nextMatchId: nextLinkId,
        loserNextMatchId: loserLinkId,
      });

      let teamIds: string[];
      if (input.entries !== undefined) {
        teamIds = await this.validateSlotEntries(tx, eventId, existing.divisionId, input.entries);
      } else {
        teamIds = (existing.matchEntries ?? [])
          .map((me) => me.entry?.team?.id)
          .filter((id): id is string => Boolean(id));
      }

      const nextStartAt = input.startAt !== undefined ? input.startAt : existing.startAt;
      const nextDuration = input.durationMinutes ?? existing.durationMinutes;
      const nextVenueId = input.venueId !== undefined ? input.venueId : existing.venueId;
      const nextStatus = input.status ?? existing.status;

      const conflicts = await this.detectConflictsInTx(tx, eventId, {
        id: matchId,
        venueId: nextVenueId,
        startAt: nextStartAt,
        durationMinutes: nextDuration,
        status: nextStatus,
        teamIds,
      });

      if (conflicts.length > 0 && !input.overrideConflict) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_SCHEDULE,
          message: 'Schedule conflict detected for venue or participating team',
          details: conflicts.map((c) => ({
            field: c.type === 'venue' ? 'venueId' : 'entries',
            code: `CONFLICT_${c.type.toUpperCase()}`,
            message: `${c.type} overlap with match ${c.conflictingMatchId} (${c.startAt} - ${c.scheduledEndAt})`,
          })),
        });
      }

      await tx.match.update({
        where: { id: matchId },
        data: {
          ...(input.venueId !== undefined ? { venueId: input.venueId } : {}),
          ...(input.roundNumber !== undefined ? { roundNumber: input.roundNumber } : {}),
          ...(input.matchNumber !== undefined ? { matchNumber: input.matchNumber } : {}),
          ...(input.stage !== undefined ? { stage: input.stage } : {}),
          ...(input.groupName !== undefined ? { groupName: input.groupName } : {}),
          ...(input.startAt !== undefined ? { startAt: input.startAt } : {}),
          ...(input.durationMinutes !== undefined
            ? { durationMinutes: input.durationMinutes }
            : {}),
          scheduledEndAt: computeScheduledEndAt(nextStartAt, nextDuration),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.isBye !== undefined ? { isBye: input.isBye } : {}),
          ...(input.nextMatchId !== undefined ? { nextMatchId: input.nextMatchId } : {}),
          ...(input.nextSlot !== undefined ? { nextSlot: input.nextSlot } : {}),
          ...(input.loserNextMatchId !== undefined
            ? { loserNextMatchId: input.loserNextMatchId }
            : {}),
          ...(input.loserNextSlot !== undefined ? { loserNextSlot: input.loserNextSlot } : {}),
          version: existing.version + 1,
        },
      });

      if (input.entries !== undefined) {
        await tx.matchEntry.deleteMany({ where: { eventId, matchId } });
        for (const slotEntry of input.entries) {
          await tx.matchEntry.create({
            data: {
              eventId,
              matchId,
              entryId: slotEntry.entryId,
              slot: slotEntry.slot,
            },
          });
        }
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action:
          conflicts.length > 0 && input.overrideConflict
            ? MATCH_AUDIT_ACTIONS.MATCH_SCHEDULE_CONFLICT_OVERRIDDEN
            : MATCH_AUDIT_ACTIONS.MATCH_UPDATED,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: matchId,
        oldValue: {
          venueId: existing.venueId,
          startAt: existing.startAt?.toISOString() ?? null,
          status: existing.status,
        },
        newValue: {
          venueId: nextVenueId,
          startAt: nextStartAt?.toISOString() ?? null,
          status: nextStatus,
        },
        reason: input.overrideReason ?? null,
        metadata,
      });

      return tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      });
    });

    return this.mapMatch(updated as MatchWithRelations, true);
  }

  async rotateObsToken(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ matchId: string; obsOverlayToken: string }> {
    const nextToken = this.generate256BitToken();

    const previousToken = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.match.findFirst({ where: { id: matchId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'MATCH_NOT_FOUND',
          message: 'Match not found in this event',
        });
      }

      await tx.match.update({
        where: { id: matchId },
        data: { obsOverlayToken: nextToken },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: MATCH_AUDIT_ACTIONS.MATCH_OBS_TOKEN_ROTATED,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: matchId,
        newValue: { rotated: true },
        metadata,
      });

      return existing.obsOverlayToken;
    });

    // Post-commit: revoke & disconnect any OBS clients using the rotated token
    if (previousToken) {
      this.realtimePublisher?.revokeObsRoom(previousToken, matchId);
    }

    return { matchId, obsOverlayToken: nextToken };
  }

  // ===========================================================================
  // Scoring & 6-State Result Machine (FR-06.2, FR-15.1, RULE-03, RULE-04)
  // ===========================================================================

  async updateLiveScore(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: UpdateLiveScoreInput,
    idempotencyKey?: string | null,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    const run = async () =>
      this.applyScoreMutation(eventId, matchId, actor, memberships, input, false, metadata);

    if (idempotencyKey) {
      const res = await this.idempotencyService.execute(
        {
          userId: actor.id,
          eventId,
          clientRequestId: idempotencyKey,
          endpoint: `PATCH /e/${eventId}/matches/${matchId}/score`,
          payload: input,
        },
        async () => ({ statusCode: 200, body: await run() }),
      );
      return res.replayed
        ? this.scoreResponse(res.body, eventId, matchId, actor, memberships)
        : res.body;
    }

    return run();
  }

  async submitMatchResult(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: SubmitMatchResultInput,
    idempotencyKey?: string | null,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    const run = async () =>
      this.applyScoreMutation(eventId, matchId, actor, memberships, input, true, metadata);

    if (idempotencyKey) {
      const res = await this.idempotencyService.execute(
        {
          userId: actor.id,
          eventId,
          clientRequestId: idempotencyKey,
          endpoint: `POST /e/${eventId}/matches/${matchId}/submit`,
          payload: input,
        },
        async () => ({ statusCode: 200, body: await run() }),
      );
      return res.replayed
        ? this.scoreResponse(res.body, eventId, matchId, actor, memberships)
        : res.body;
    }

    return run();
  }

  /**
   * Offline Batch Score Sync (FR-06.3).
   * Replays queued offline scoring mutations sequentially using each item's `clientRequestId`
   * as an idempotency key. Stops on the first conflict/failure so the client can reconcile
   * against `latestMatch` without corrupting match state.
   */
  async syncOfflineScoreBatch(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: SyncScoreBatchInput,
    metadata?: RequestMetadata,
  ): Promise<ScoreBatchSyncResult> {
    const results: ScoreBatchOperationOutcome[] = [];
    let appliedCount = 0;
    let conflictCount = 0;
    let failedCount = 0;
    let skippedCount = 0;
    let halted = false;
    let latestMatch: MatchItem | null = null;

    for (const op of input.operations) {
      if (halted) {
        skippedCount += 1;
        results.push({
          clientRequestId: op.clientRequestId,
          action: op.action,
          status: 'skipped',
          message: 'Skipped because a prior operation in the batch conflicted or failed',
        });
        continue;
      }

      const payload = {
        version: op.version,
        client_request_id: op.clientRequestId,
        entries: op.entries,
      };

      try {
        const updated =
          op.action === 'update_score'
            ? await this.updateLiveScore(
                eventId,
                matchId,
                actor,
                memberships,
                payload,
                op.clientRequestId,
                metadata,
              )
            : await this.submitMatchResult(
                eventId,
                matchId,
                actor,
                memberships,
                payload,
                op.clientRequestId,
                metadata,
              );

        latestMatch = updated;
        appliedCount += 1;
        results.push({
          clientRequestId: op.clientRequestId,
          action: op.action,
          status: 'applied',
          httpStatus: 200,
          matchVersion: updated.version,
        });
      } catch (err) {
        if (err instanceof HttpException) {
          const httpStatus = err.getStatus();
          const body = err.getResponse() as string | { code?: string; message?: string | string[] };
          const errorCode =
            typeof body === 'object' && body !== null && typeof body.code === 'string'
              ? body.code
              : undefined;
          const message =
            typeof body === 'string'
              ? body
              : typeof body?.message === 'string'
                ? body.message
                : Array.isArray(body?.message)
                  ? body.message.join('; ')
                  : err.message;

          if (httpStatus === 409) {
            conflictCount += 1;
            results.push({
              clientRequestId: op.clientRequestId,
              action: op.action,
              status: 'conflict',
              httpStatus,
              errorCode,
              message,
            });
          } else {
            failedCount += 1;
            results.push({
              clientRequestId: op.clientRequestId,
              action: op.action,
              status: 'failed',
              httpStatus,
              errorCode,
              message,
            });
          }
          halted = true;
          continue;
        }
        throw err;
      }
    }

    if (!latestMatch) {
      try {
        const scoringRoles = memberships.filter((m) => m.role !== EVENT_ROLES.TEAM_MANAGER);
        const latest = await this.getTenantMatchById(eventId, matchId, actor, scoringRoles);
        latestMatch = this.scoreResponse(latest, eventId, matchId, actor, scoringRoles);
      } catch {
        latestMatch = null;
      }
    }

    return {
      matchId,
      totalOperations: input.operations.length,
      appliedCount,
      conflictCount,
      failedCount,
      skippedCount,
      results,
      latestMatch,
    };
  }

  async verifyMatchResult(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    input: VerifyMatchResultInput,
    idempotencyKey?: string | null,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    const run = async (): Promise<MatchItem> => {
      const verified = await this.prisma.withTenant(eventId, async (tx) => {
        const existing = (await tx.match.findFirst({
          where: { id: matchId, eventId },
          include: this.matchInclude(),
        })) as MatchWithRelations | null;

        if (!existing || !existing.division) {
          throw new NotFoundException({
            code: 'MATCH_NOT_FOUND',
            message: 'Match not found in this event',
          });
        }

        this.assertOptimisticVersion(existing, input.version);

        if (existing.resultStatus !== ResultStatus.submitted) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: `Match result must be 'submitted' before verification (current: '${existing.resultStatus}')`,
          });
        }

        // Acquire row-level locks on current + downstream target matches to prevent race conditions (SRS-ERR-06)
        await this.lockMatchesForUpdate(tx, [
          existing.id,
          ...(existing.nextMatchId ? [existing.nextMatchId] : []),
          ...(existing.loserNextMatchId ? [existing.loserNextMatchId] : []),
        ]);

        const now = new Date();
        await tx.match.update({
          where: { id: matchId },
          data: {
            resultStatus: ResultStatus.verified,
            verifiedBy: actor.id,
            verifiedAt: now,
            version: existing.version + 1,
          },
        });

        // ACID Auto-Advance on verified (FR-08.1, BR-007)
        const winner = (existing.matchEntries ?? []).find((me) => me.outcome === MatchOutcome.win);
        const loser = (existing.matchEntries ?? []).find((me) => me.outcome === MatchOutcome.loss);

        if (winner && existing.nextMatchId && existing.nextSlot) {
          await this.upsertSlotEntry(
            tx,
            eventId,
            existing.nextMatchId,
            existing.nextSlot,
            winner.entryId,
          );
        }

        if (
          loser &&
          existing.division.thirdPlaceRule === ThirdPlaceRule.single &&
          existing.loserNextMatchId &&
          existing.loserNextSlot
        ) {
          await this.upsertSlotEntry(
            tx,
            eventId,
            existing.loserNextMatchId,
            existing.loserNextSlot,
            loser.entryId,
          );
        }

        // DEC-BIZ-008: Event Admin may self-verify, explicitly flagged in audit_logs
        const selfVerified = existing.reportedBy === actor.id;
        await this.auditService.recordTenantTx(tx, eventId, {
          action: MATCH_AUDIT_ACTIONS.MATCH_RESULT_VERIFIED,
          actorUserId: actor.id,
          targetTable: 'matches',
          targetId: matchId,
          oldValue: { resultStatus: existing.resultStatus },
          newValue: {
            resultStatus: ResultStatus.verified,
            selfVerified,
            winnerEntryId: winner?.entryId ?? null,
            advancedToMatchId: existing.nextMatchId,
          },
          reason: input.note ?? null,
          metadata,
        });

        return tx.match.findFirst({
          where: { id: matchId, eventId },
          include: this.matchInclude(),
        });
      });

      const mapped = this.mapMatch(verified as MatchWithRelations, true);
      await this.invalidateDivisionCaches(eventId, mapped.divisionId);
      this.realtimePublisher?.emitMatchResultVerified(this.toRealtimePayload(mapped));
      return this.withoutObsToken(mapped);
    };

    if (idempotencyKey) {
      const res = await this.idempotencyService.execute(
        {
          userId: actor.id,
          eventId,
          clientRequestId: idempotencyKey,
          endpoint: `POST /e/${eventId}/matches/${matchId}/verify`,
          payload: input,
        },
        async () => ({ statusCode: 200, body: await run() }),
      );
      return this.withoutObsToken(res.body);
    }

    return run();
  }

  async officializeMatchResult(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    input: OfficializeMatchResultInput,
    idempotencyKey?: string | null,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    const run = async (): Promise<MatchItem> => {
      const officialized = await this.prisma.withTenant(eventId, async (tx) => {
        const existing = (await tx.match.findFirst({
          where: { id: matchId, eventId },
          include: this.matchInclude(),
        })) as MatchWithRelations | null;

        if (!existing) {
          throw new NotFoundException({
            code: 'MATCH_NOT_FOUND',
            message: 'Match not found in this event',
          });
        }

        this.assertOptimisticVersion(existing, input.version);

        if (existing.resultStatus !== ResultStatus.verified) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: `Match result must be 'verified' before officialization (current: '${existing.resultStatus}')`,
          });
        }

        // BR-008: Block officialization while any open/under_review dispute exists
        const activeDisputes = await tx.dispute.count({
          where: {
            eventId,
            matchId,
            status: { in: ['open', 'under_review'] },
          },
        });
        if (activeDisputes > 0) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: 'Cannot officialize match while an open or under-review dispute exists',
          });
        }

        await tx.match.update({
          where: { id: matchId },
          data: {
            resultStatus: ResultStatus.official,
            officializedAt: new Date(),
            version: existing.version + 1,
          },
        });

        await this.auditService.recordTenantTx(tx, eventId, {
          action: MATCH_AUDIT_ACTIONS.MATCH_RESULT_OFFICIALIZED,
          actorUserId: actor.id,
          targetTable: 'matches',
          targetId: matchId,
          oldValue: { resultStatus: existing.resultStatus },
          newValue: { resultStatus: ResultStatus.official },
          reason: input.note ?? null,
          metadata,
        });

        if (this.notificationsService) {
          const teamIds = (existing.matchEntries ?? [])
            .map((me) => me.entry?.team?.id)
            .filter((id): id is string => Boolean(id));
          await this.notificationsService.enqueueOutboxInTx(tx, {
            eventId,
            eventType: 'result_official',
            matchId,
            teamIds,
            dedupScopeKey: `${matchId}:v${existing.version + 1}`,
          });
        }

        return tx.match.findFirst({
          where: { id: matchId, eventId },
          include: this.matchInclude(),
        });
      });

      const mapped = this.mapMatch(officialized as MatchWithRelations, true);
      await this.invalidateDivisionCaches(eventId, mapped.divisionId);
      this.realtimePublisher?.emitMatchResultVerified(this.toRealtimePayload(mapped));
      return this.withoutObsToken(mapped);
    };

    if (idempotencyKey) {
      const res = await this.idempotencyService.execute(
        {
          userId: actor.id,
          eventId,
          clientRequestId: idempotencyKey,
          endpoint: `POST /e/${eventId}/matches/${matchId}/officialize`,
          payload: input,
        },
        async () => ({ statusCode: 200, body: await run() }),
      );
      return this.withoutObsToken(res.body);
    }

    return run();
  }

  // ===========================================================================
  // Match Exceptions: Walkover, DQ, Cancelled, Postponed (FR-15.2)
  // ===========================================================================

  async recordMatchException(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    input: MatchExceptionInput,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    if (input.newVenueId) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, input.newVenueId);
    }

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = (await tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      })) as MatchWithRelations | null;

      if (!existing || !existing.division) {
        throw new NotFoundException({
          code: 'MATCH_NOT_FOUND',
          message: 'Match not found in this event',
        });
      }

      this.assertOptimisticVersion(existing, input.version);

      if (input.exceptionType === 'postponed') {
        const nextStart = input.newStartAt !== undefined ? input.newStartAt : existing.startAt;
        const nextVenue = input.newVenueId !== undefined ? input.newVenueId : existing.venueId;
        const teamIds = (existing.matchEntries ?? [])
          .map((me) => me.entry?.team?.id)
          .filter((id): id is string => Boolean(id));

        if (nextStart) {
          const conflicts = await this.detectConflictsInTx(tx, eventId, {
            id: matchId,
            venueId: nextVenue,
            startAt: nextStart,
            durationMinutes: existing.durationMinutes,
            status: MatchStatus.scheduled,
            teamIds,
          });
          if (conflicts.length > 0 && !input.overrideConflict) {
            throw new ConflictException({
              code: ERROR_CODES.CONFLICT_SCHEDULE,
              message: 'Rescheduled match time conflicts with an existing match',
              details: conflicts.map((c) => ({
                field: c.type === 'venue' ? 'newVenueId' : 'newStartAt',
                code: `CONFLICT_${c.type.toUpperCase()}`,
                message: `${c.type} overlap with match ${c.conflictingMatchId}`,
              })),
            });
          }
        }

        await tx.match.update({
          where: { id: matchId },
          data: {
            status: input.newStartAt ? MatchStatus.scheduled : MatchStatus.postponed,
            venueId: nextVenue,
            startAt: nextStart,
            scheduledEndAt: computeScheduledEndAt(nextStart, existing.durationMinutes),
            version: existing.version + 1,
          },
        });

        if (this.notificationsService) {
          await this.notificationsService.enqueueOutboxInTx(tx, {
            eventId,
            eventType: 'match_postponed',
            matchId,
            teamIds,
            dedupScopeKey: `${matchId}:v${existing.version + 1}`,
          });
        }
      } else if (input.exceptionType === 'cancelled') {
        await tx.match.update({
          where: { id: matchId },
          data: {
            status: MatchStatus.cancelled,
            resultStatus: ResultStatus.official,
            verifiedBy: actor.id,
            verifiedAt: new Date(),
            officializedAt: new Date(),
            version: existing.version + 1,
          },
        });
        for (const me of existing.matchEntries ?? []) {
          await tx.matchEntry.update({
            where: { id: me.id },
            data: { outcome: MatchOutcome.cancelled, version: me.version + 1 },
          });
        }
      } else {
        // walkover or dq
        const winnerEntry = (existing.matchEntries ?? []).find(
          (me) => me.entryId === input.winnerEntryId,
        );
        if (!winnerEntry) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: 'winnerEntryId is not a participant in this match',
          });
        }

        const scoringCfg = existing.division.scoringConfig as Partial<ScoringConfigV1> | null;
        const winScore = scoringCfg?.walkover_win_score ?? null;
        const lossScore = scoringCfg?.walkover_loss_score ?? null;
        const loserOutcome =
          input.exceptionType === 'walkover' ? MatchOutcome.walkover : MatchOutcome.dq;

        await tx.match.update({
          where: { id: matchId },
          data: {
            status: MatchStatus.finished,
            resultStatus: ResultStatus.verified,
            reportedBy: existing.reportedBy ?? actor.id,
            verifiedBy: actor.id,
            verifiedAt: new Date(),
            version: existing.version + 1,
          },
        });

        for (const me of existing.matchEntries ?? []) {
          const isWinner = me.entryId === input.winnerEntryId;
          await tx.matchEntry.update({
            where: { id: me.id },
            data: {
              outcome: isWinner ? MatchOutcome.win : loserOutcome,
              rankPosition: isWinner ? 1 : 2,
              ...(winScore !== null && isWinner
                ? { scoreNumeric: winScore, scoreDisplay: String(winScore) }
                : {}),
              ...(lossScore !== null && !isWinner
                ? { scoreNumeric: lossScore, scoreDisplay: String(lossScore) }
                : {}),
              version: me.version + 1,
            },
          });
        }

        if (existing.nextMatchId && existing.nextSlot) {
          await this.upsertSlotEntry(
            tx,
            eventId,
            existing.nextMatchId,
            existing.nextSlot,
            winnerEntry.entryId,
          );
        }
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: MATCH_AUDIT_ACTIONS.MATCH_EXCEPTION_RECORDED,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: matchId,
        oldValue: { status: existing.status, resultStatus: existing.resultStatus },
        newValue: {
          exceptionType: input.exceptionType,
          winnerEntryId: input.winnerEntryId ?? null,
        },
        reason: input.reason,
        metadata,
      });

      return tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      });
    });

    const mapped = this.mapMatch(updated as MatchWithRelations, true);
    await this.invalidateDivisionCaches(eventId, mapped.divisionId);
    this.realtimePublisher?.emitMatchStatusChanged(this.toRealtimePayload(mapped));
    return mapped;
  }

  // ===========================================================================
  // Unlock Impact Preview & Controlled Unlock Cascade (RULE-03, DEC-BIZ-009 A)
  // ===========================================================================

  async getUnlockImpactPreview(eventId: string, matchId: string): Promise<UnlockImpactPreview> {
    return this.prisma.withTenant(eventId, (tx) =>
      this.computeUnlockImpactInTx(tx, eventId, matchId),
    );
  }

  async unlockMatchCascade(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: UnlockMatchCascadeInput,
    metadata?: RequestMetadata,
  ): Promise<UnlockCascadeResult> {
    const isEventAdmin = memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN);
    const isBreakGlass = actor.isSuperAdmin && !isEventAdmin;

    const result = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = (await tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      })) as MatchWithRelations | null;

      if (!existing) {
        throw new NotFoundException({
          code: 'MATCH_NOT_FOUND',
          message: 'Match not found in this event',
        });
      }

      this.assertOptimisticVersion(existing, input.version);

      const impact = await this.computeUnlockImpactInTx(tx, eventId, matchId);
      if (impact.impactHash !== input.expectedImpactHash) {
        throw new ConflictException({
          code: ERROR_CODES.OPTIMISTIC_LOCK_CONFLICT,
          message:
            'Downstream bracket state changed since Impact Preview; refresh unlock-impact before confirming',
          details: [{ field: 'expectedImpactHash', message: `Current hash: ${impact.impactHash}` }],
        });
      }

      const downstreamIds = impact.downstreamMatches.map((m) => m.id);
      await this.lockMatchesForUpdate(tx, [matchId, ...downstreamIds]);

      const now = new Date();

      // 1. Unlock root match for re-scoring
      await tx.match.update({
        where: { id: matchId },
        data: {
          status: MatchStatus.live,
          resultStatus: ResultStatus.live_provisional,
          verifiedBy: null,
          verifiedAt: null,
          officializedAt: null,
          isUnlocked: true,
          unlockedBy: actor.id,
          unlockedAt: now,
          version: existing.version + 1,
        },
      });

      // 2. Cascade reset all downstream matches in DAG
      for (const downId of downstreamIds) {
        await tx.matchEntry.deleteMany({ where: { eventId, matchId: downId } });
        await tx.match.update({
          where: { id: downId },
          data: {
            status: MatchStatus.scheduled,
            resultStatus: ResultStatus.pending,
            reportedBy: null,
            verifiedBy: null,
            verifiedAt: null,
            officializedAt: null,
            version: { increment: 1 },
          },
        });
      }

      // 3. Revoke active E-Certificates bound to affected placements (DEC-BIZ-009 Option A)
      let revokedCertificates = 0;
      if (impact.affectedActiveCertificateIds.length > 0) {
        const revoked = await tx.certificate.updateMany({
          where: {
            eventId,
            id: { in: impact.affectedActiveCertificateIds },
            status: CertificateStatus.active,
          },
          data: {
            status: CertificateStatus.revoked,
            revokedAt: now,
            revokedReason: `Auto-revoked by match unlock cascade: ${input.reason}`,
          },
        });
        revokedCertificates = revoked.count;
      }

      // 4. Remove affected placements so Olympic Medal Tally recalculates cleanly
      let removedPlacements = 0;
      if (impact.affectedPlacementIds.length > 0) {
        const deleted = await tx.placement.deleteMany({
          where: { eventId, id: { in: impact.affectedPlacementIds } },
        });
        removedPlacements = deleted.count;
      }

      // 5. Append-Only Audit Log (including Break-Glass flag if Super Admin)
      await this.auditService.recordTenantTx(tx, eventId, {
        action: MATCH_AUDIT_ACTIONS.MATCH_UNLOCK_CASCADE,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: matchId,
        oldValue: {
          status: existing.status,
          resultStatus: existing.resultStatus,
          verifiedBy: existing.verifiedBy,
        },
        newValue: {
          status: MatchStatus.live,
          resultStatus: ResultStatus.live_provisional,
          resetDownstreamMatchIds: downstreamIds,
          removedPlacementIds: impact.affectedPlacementIds,
          revokedCertificateIds: impact.affectedActiveCertificateIds,
        },
        reason: input.reason,
        isBreakGlass,
        metadata,
      });

      const refreshed = (await tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      })) as MatchWithRelations;

      return {
        match: this.mapMatch(refreshed, true),
        cascadeSummary: {
          resetDownstreamMatches: downstreamIds.length,
          removedPlacements,
          revokedCertificates,
        },
      };
    });

    await this.invalidateDivisionCaches(eventId, result.match.divisionId);
    this.realtimePublisher?.emitMatchStatusChanged(this.toRealtimePayload(result.match));
    if (result.cascadeSummary.removedPlacements > 0) {
      this.realtimePublisher?.emitMedalUpdated({
        eventId,
        divisionId: result.match.divisionId,
        reason: 'unlock_cascade',
        emittedAt: new Date().toISOString(),
      });
    }
    return result;
  }

  // ===========================================================================
  // Public Zero-Login Match Schedule & Bracket Read APIs (FR-05.4)
  // ===========================================================================

  async listPublicMatches(slug: string, query: ListMatchesQuery): Promise<MatchItem[]> {
    const event = await this.resolvePublicEvent(slug);
    return this.listMatches(event.id, this.buildMatchWhere(event.id, query), false);
  }

  async getPublicDivisionBracket(slug: string, divisionId: string): Promise<MatchItem[]> {
    const event = await this.resolvePublicEvent(slug);
    await this.sportsDivisionsService.getDivisionById(event.id, divisionId);

    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.match.findMany({
        where: { eventId: event.id, divisionId },
        include: this.matchInclude(),
        orderBy: [{ roundNumber: 'asc' }, { matchNumber: 'asc' }],
      }),
    );

    return rows.map((row) => this.mapMatch(row as MatchWithRelations, false));
  }

  // ===========================================================================
  // Internal Helpers
  // ===========================================================================

  private async applyScoreMutation(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: UpdateLiveScoreInput | SubmitMatchResultInput,
    isFinalSubmission: boolean,
    metadata?: RequestMetadata,
  ): Promise<MatchItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = (await tx.match.findFirst({
        where: { id: matchId, eventId },
        include: {
          ...this.matchInclude(),
          nextMatch: { select: { status: true } },
          loserNextMatch: { select: { status: true } },
        },
      })) as
        | (MatchWithRelations & {
            nextMatch?: { status: MatchStatus } | null;
            loserNextMatch?: { status: MatchStatus } | null;
          })
        | null;

      if (!existing || !existing.division) {
        throw new NotFoundException({
          code: 'MATCH_NOT_FOUND',
          message: 'Match not found in this event',
        });
      }

      // Layer 4 Sport Scope + Layer 4.5 + RULE-03 Lock Check
      const access = competitionAccess(eventId, actor, memberships);
      if (!access.admin) {
        if (!access.sportIds.includes(existing.division.sportId)) {
          throw new ForbiddenException({
            code: ERROR_CODES.FORBIDDEN,
            message: 'You are not assigned as a scorekeeper for this sport',
          });
        }

        const locked = isMatchLockedForScorekeeper({
          status: existing.status,
          resultStatus: existing.resultStatus,
          nextMatchStatus: existing.nextMatch?.status ?? null,
          loserNextMatchStatus: existing.loserNextMatch?.status ?? null,
        });
        if (locked) {
          throw new ForbiddenException({
            code: ERROR_CODES.FORBIDDEN,
            message: 'Match is locked for scorekeepers (RULE-03); Event Admin must unlock it first',
          });
        }
      } else if (
        existing.status === MatchStatus.cancelled ||
        existing.resultStatus === ResultStatus.official
      ) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: `Cannot record scores on match with status '${existing.status}' / resultStatus '${existing.resultStatus}'`,
        });
      }

      this.assertOptimisticVersion(existing, input.version);

      const existingEntries = existing.matchEntries ?? [];
      const entryMap = new Map(existingEntries.map((me) => [me.entryId, me]));

      for (const scoreInput of input.entries) {
        if (!entryMap.has(scoreInput.entryId)) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: `Entry '${scoreInput.entryId}' is not assigned to this match`,
            details: [{ field: 'entries', message: 'Unknown match entry' }],
          });
        }
      }

      if (existing.division.format === DivisionFormat.ranking) {
        const scoreIds = new Set(input.entries.map(({ entryId }) => entryId));
        if (
          scoreIds.size !== input.entries.length ||
          (isFinalSubmission && scoreIds.size !== entryMap.size)
        ) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: 'Ranked scores must be unique and final results must cover every match entry',
            details: [{ field: 'entries', message: 'Duplicate or missing ranked entry scores' }],
          });
        }
        if (
          input.entries.some(
            ({ scoreNumeric }) =>
              scoreNumeric > 999999999.999 || Number(scoreNumeric.toFixed(3)) !== scoreNumeric,
          )
        ) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message: 'Ranked scores support up to nine integer and three decimal digits',
            details: [{ field: 'scoreNumeric', message: 'Score exceeds supported precision' }],
          });
        }
      }

      const evaluation = evaluateMatchScores({
        divisionFormat: existing.division.format,
        stage: existing.stage,
        scoreType: existing.division.scoreType,
        scoringConfig: existing.division.scoringConfig as Partial<ScoringConfigV1> | null,
        entries: input.entries.map((item) => ({
          entryId: item.entryId,
          slot: entryMap.get(item.entryId)!.slot,
          scoreNumeric: item.scoreNumeric,
          scoreDisplay: item.scoreDisplay ?? String(item.scoreNumeric),
          scoreDetail: (item.scoreDetail ?? null) as Record<string, unknown> | null,
        })),
        isFinalSubmission,
      });

      const nextMatchStatus = isFinalSubmission ? MatchStatus.finished : MatchStatus.live;
      const nextResultStatus = isFinalSubmission
        ? ResultStatus.submitted
        : ResultStatus.live_provisional;

      await tx.match.update({
        where: { id: matchId },
        data: {
          status: nextMatchStatus,
          resultStatus: nextResultStatus,
          reportedBy: actor.id,
          version: existing.version + 1,
        },
      });

      for (const evalEntry of evaluation.evaluatedEntries) {
        const me = entryMap.get(evalEntry.entryId)!;
        await tx.matchEntry.update({
          where: { id: me.id },
          data: {
            scoreNumeric: evalEntry.scoreNumeric,
            scoreDisplay: evalEntry.scoreDisplay ?? String(evalEntry.scoreNumeric),
            ...(evalEntry.scoreDetail !== undefined && evalEntry.scoreDetail !== null
              ? { scoreDetail: evalEntry.scoreDetail as Prisma.InputJsonValue }
              : {}),
            outcome: evalEntry.outcome,
            rankPosition: evalEntry.rankPosition,
            version: me.version + 1,
          },
        });
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: isFinalSubmission
          ? MATCH_AUDIT_ACTIONS.MATCH_RESULT_SUBMITTED
          : MATCH_AUDIT_ACTIONS.MATCH_SCORE_UPDATED,
        actorUserId: actor.id,
        targetTable: 'matches',
        targetId: matchId,
        oldValue: {
          status: existing.status,
          resultStatus: existing.resultStatus,
          version: existing.version,
        },
        newValue: {
          status: nextMatchStatus,
          resultStatus: nextResultStatus,
          version: existing.version + 1,
          scores: evaluation.evaluatedEntries.map((e) => ({
            entryId: e.entryId,
            scoreNumeric: e.scoreNumeric,
            outcome: e.outcome,
          })),
        },
        metadata,
      });

      return tx.match.findFirst({
        where: { id: matchId, eventId },
        include: this.matchInclude(),
      });
    });

    const mapped = this.mapMatch(updated as MatchWithRelations, true);
    const realtimePayload = this.toRealtimePayload(mapped);
    if (isFinalSubmission) {
      this.realtimePublisher?.emitMatchStatusChanged(realtimePayload);
    } else {
      this.realtimePublisher?.emitMatchScoreUpdated(realtimePayload);
    }
    // Route the live update before removing credentials from the response and replay store.
    return this.withoutObsToken(mapped);
  }

  private scoreResponse(
    match: MatchItem,
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): MatchItem {
    // Legacy replay bodies predate the credential filter. Assignment may have changed too.
    const access = competitionAccess(eventId, actor, memberships);
    if (
      match.eventId !== eventId ||
      match.id !== matchId ||
      (!access.admin && (!match.sportId || !access.sportIds.includes(match.sportId)))
    ) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Match outside scoring scope',
      });
    }
    return this.withoutObsToken(match);
  }

  private withoutObsToken(match: MatchItem): MatchItem {
    const result = { ...match };
    delete result.obsOverlayToken;
    return result;
  }

  private toRealtimePayload(match: MatchItem): MatchRealtimeEventPayload {
    return {
      eventId: match.eventId,
      matchId: match.id,
      divisionId: match.divisionId,
      obsOverlayToken: match.obsOverlayToken ?? null,
      status: match.status,
      resultStatus: match.resultStatus,
      isProvisional: match.resultStatus !== ResultStatus.official,
      version: match.version,
      entries: match.entries.map((e) => ({
        slot: e.slot,
        entryId: e.entryId,
        scoreNumeric: e.scoreNumeric,
        scoreDisplay: e.scoreDisplay,
        scoreDetail:
          e.scoreDetail && typeof e.scoreDetail === 'object'
            ? (e.scoreDetail as Record<string, unknown>)
            : null,
        outcome: e.outcome,
        rankPosition: e.rankPosition,
      })),
      emittedAt: new Date().toISOString(),
    };
  }

  private async computeUnlockImpactInTx(
    tx: TransactionClient,
    eventId: string,
    matchId: string,
  ): Promise<UnlockImpactPreview> {
    const root = await tx.match.findFirst({
      where: { id: matchId, eventId },
      select: { id: true, divisionId: true },
    });
    if (!root) {
      throw new NotFoundException({
        code: 'MATCH_NOT_FOUND',
        message: 'Match not found in this event',
      });
    }

    const divisionMatches = await tx.match.findMany({
      where: { eventId, divisionId: root.divisionId },
      select: {
        id: true,
        roundNumber: true,
        matchNumber: true,
        status: true,
        resultStatus: true,
        nextMatchId: true,
        loserNextMatchId: true,
      },
    });

    const downstreamIds = collectDownstreamMatchIds(matchId, divisionMatches);
    const byId = new Map(divisionMatches.map((m) => [m.id, m]));
    const downstreamMatches = downstreamIds
      .map((id) => byId.get(id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .map((m) => ({
        id: m.id,
        roundNumber: m.roundNumber,
        matchNumber: m.matchNumber,
        status: m.status,
        resultStatus: m.resultStatus,
      }));

    const placements = await tx.placement.findMany({
      where: { eventId, divisionId: root.divisionId },
      select: { id: true },
    });
    const affectedPlacementIds = placements.map((p) => p.id);

    const activeCerts =
      affectedPlacementIds.length > 0
        ? await tx.certificate.findMany({
            where: {
              eventId,
              placementId: { in: affectedPlacementIds },
              status: CertificateStatus.active,
            },
            select: { id: true },
          })
        : [];
    const affectedActiveCertificateIds = activeCerts.map((c) => c.id);

    const impactHash = computeCascadeImpactHash({
      rootMatchId: matchId,
      downstreamMatchIds: downstreamIds,
      affectedPlacementIds,
      affectedCertificateIds: affectedActiveCertificateIds,
    });

    return {
      matchId,
      downstreamMatches,
      affectedPlacementIds,
      affectedActiveCertificateIds,
      impactHash,
    };
  }

  private assertOptimisticVersion(match: MatchWithRelations, expectedVersion: number): void {
    if (match.version !== expectedVersion) {
      throw new ConflictException({
        code: ERROR_CODES.OPTIMISTIC_LOCK_CONFLICT,
        message: `Match version mismatch (expected ${expectedVersion}, server has ${match.version})`,
        details: [
          {
            field: 'version',
            code: 'STALE_VERSION',
            message: JSON.stringify({
              serverVersion: match.version,
              status: match.status,
              resultStatus: match.resultStatus,
            }),
          },
        ],
      });
    }
  }

  private async lockMatchesForUpdate(tx: TransactionClient, matchIds: string[]): Promise<void> {
    if (matchIds.length === 0 || typeof tx.$queryRaw !== 'function') {
      return;
    }
    const sorted = [...new Set(matchIds)].sort();
    for (const id of sorted) {
      await tx.$queryRaw`SELECT id FROM matches WHERE id = ${id}::uuid FOR UPDATE`;
    }
  }

  private async upsertSlotEntry(
    tx: TransactionClient,
    eventId: string,
    targetMatchId: string,
    slot: number,
    entryId: string,
  ): Promise<void> {
    const existingSlot = await tx.matchEntry.findFirst({
      where: { eventId, matchId: targetMatchId, slot },
    });
    if (existingSlot) {
      await tx.matchEntry.update({
        where: { id: existingSlot.id },
        data: { entryId, version: existingSlot.version + 1 },
      });
    } else {
      await tx.matchEntry.create({
        data: {
          eventId,
          matchId: targetMatchId,
          entryId,
          slot,
        },
      });
    }
  }

  private async validateSlotEntries(
    tx: TransactionClient,
    eventId: string,
    divisionId: string,
    slots: Array<{ entryId: string; slot: number }>,
  ): Promise<string[]> {
    const seenSlots = new Set<number>();
    const seenEntries = new Set<string>();
    const teamIds: string[] = [];

    for (const item of slots) {
      if (seenSlots.has(item.slot)) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: `Duplicate match slot ${item.slot}`,
        });
      }
      if (seenEntries.has(item.entryId)) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: `Entry '${item.entryId}' cannot appear twice in the same match`,
        });
      }
      seenSlots.add(item.slot);
      seenEntries.add(item.entryId);

      const entry = await tx.entry.findFirst({
        where: { id: item.entryId, eventId, divisionId },
        select: { id: true, teamId: true },
      });
      if (!entry) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: `Entry '${item.entryId}' does not belong to this division`,
        });
      }
      teamIds.push(entry.teamId);
    }

    return teamIds;
  }

  private async validateBracketLinks(
    tx: TransactionClient,
    eventId: string,
    divisionId: string,
    matchId: string | null,
    links: { nextMatchId: string | null; loserNextMatchId: string | null },
  ): Promise<void> {
    if (!links.nextMatchId && !links.loserNextMatchId) {
      return;
    }

    const divisionMatches = await tx.match.findMany({
      where: { eventId, divisionId },
      select: { id: true, nextMatchId: true, loserNextMatchId: true },
    });
    const validIds = new Set(divisionMatches.map((m) => m.id));

    for (const targetId of [links.nextMatchId, links.loserNextMatchId]) {
      if (targetId && !validIds.has(targetId)) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: `Linked match '${targetId}' does not exist in the same division`,
          details: [{ field: 'nextMatchId', code: 'CROSS_DIVISION_LINK', message: 'Invalid link' }],
        });
      }
    }

    const candidateId = matchId ?? '__new_match__';
    if (
      hasBracketCycle(divisionMatches, {
        id: candidateId,
        nextMatchId: links.nextMatchId,
        loserNextMatchId: links.loserNextMatchId,
      })
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Bracket link would create a cycle (FR-14.2)',
        details: [{ field: 'nextMatchId', code: 'BRACKET_CYCLE_DETECTED', message: 'Cycle found' }],
      });
    }
  }

  private async detectConflictsInTx(
    tx: TransactionClient,
    eventId: string,
    candidate: {
      id?: string;
      venueId: string | null;
      startAt: Date | null;
      durationMinutes: number;
      status: MatchStatus;
      teamIds: string[];
    },
  ) {
    if (!candidate.startAt) return [];

    const existingMatches = (await tx.match.findMany({
      where: {
        eventId,
        startAt: { not: null },
        status: { notIn: [MatchStatus.cancelled, MatchStatus.postponed] },
      },
      include: {
        matchEntries: {
          include: {
            entry: { select: { teamId: true } },
          },
        },
      },
    })) as Array<Match & { matchEntries: Array<{ entry: { teamId: string } }> }>;

    return findScheduleConflicts(
      candidate,
      existingMatches.map((m) => ({
        id: m.id,
        venueId: m.venueId,
        startAt: m.startAt,
        durationMinutes: m.durationMinutes,
        status: m.status,
        teamIds: m.matchEntries.map((me) => me.entry.teamId),
      })),
    );
  }

  private async invalidateDivisionCaches(eventId: string, divisionId: string): Promise<void> {
    await this.redis
      .del(MEDAL_CACHE_KEY(eventId), STANDINGS_CACHE_KEY(divisionId))
      .catch(() => undefined);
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

  private buildMatchWhere(eventId: string, query: ListMatchesQuery): Prisma.MatchWhereInput {
    const where: Prisma.MatchWhereInput = {
      eventId,
      ...(query.divisionId ? { divisionId: query.divisionId } : {}),
      ...(query.venueId ? { venueId: query.venueId } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.sportId ? { division: { sportId: query.sportId } } : {}),
      ...(query.teamId ? { matchEntries: { some: { entry: { teamId: query.teamId } } } } : {}),
    };

    if (query.date) {
      const startOfDay = new Date(`${query.date}T00:00:00.000Z`);
      const endOfDay = new Date(`${query.date}T23:59:59.999Z`);
      where.startAt = { gte: startOfDay, lte: endOfDay };
    }

    return where;
  }

  private matchInclude() {
    return {
      division: {
        select: {
          id: true,
          sportId: true,
          format: true,
          thirdPlaceRule: true,
          scoreType: true,
          scoringConfig: true,
        },
      },
      matchEntries: {
        orderBy: { slot: 'asc' as const },
        include: {
          entry: {
            include: {
              team: true,
            },
          },
        },
      },
    };
  }

  private generate256BitToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private mapMatch(match: MatchWithRelations, includeSecrets: boolean): MatchItem {
    return {
      id: match.id,
      eventId: match.eventId,
      divisionId: match.divisionId,
      sportId: match.division?.sportId,
      venueId: match.venueId,
      roundNumber: match.roundNumber,
      matchNumber: match.matchNumber,
      stage: match.stage,
      groupName: match.groupName,
      startAt: match.startAt ? match.startAt.toISOString() : null,
      durationMinutes: match.durationMinutes,
      scheduledEndAt: match.scheduledEndAt ? match.scheduledEndAt.toISOString() : null,
      status: match.status,
      isBye: match.isBye,
      nextMatchId: match.nextMatchId,
      nextSlot: match.nextSlot,
      loserNextMatchId: match.loserNextMatchId,
      loserNextSlot: match.loserNextSlot,
      resultStatus: match.resultStatus,
      isProvisional: match.resultStatus !== ResultStatus.official,
      ...(includeSecrets ? { obsOverlayToken: match.obsOverlayToken } : {}),
      reportedBy: match.reportedBy,
      verifiedBy: match.verifiedBy,
      verifiedAt: match.verifiedAt ? match.verifiedAt.toISOString() : null,
      officializedAt: match.officializedAt ? match.officializedAt.toISOString() : null,
      isUnlocked: match.isUnlocked,
      unlockedBy: match.unlockedBy,
      unlockedAt: match.unlockedAt ? match.unlockedAt.toISOString() : null,
      version: match.version,
      entries: (match.matchEntries ?? []).map((me) => ({
        id: me.id,
        entryId: me.entryId,
        slot: me.slot,
        teamId: me.entry?.team?.id,
        teamName: me.entry?.team?.name,
        teamShortName: me.entry?.team?.shortName ?? null,
        teamColorHex: me.entry?.team?.colorHex ?? null,
        scoreNumeric: me.scoreNumeric !== null ? Number(me.scoreNumeric) : null,
        scoreDisplay: me.scoreDisplay,
        scoreDetail: me.scoreDetail,
        outcome: me.outcome,
        rankPosition: me.rankPosition,
        version: me.version,
      })),
      createdAt: match.createdAt.toISOString(),
      updatedAt: match.updatedAt.toISOString(),
    };
  }
}
