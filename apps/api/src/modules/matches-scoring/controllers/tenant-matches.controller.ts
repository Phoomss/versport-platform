import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { extractIdempotencyKey } from '../../../common/idempotency/idempotency.service';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  AllowSuperAdmin,
  CurrentEvent,
  CurrentEventMemberships,
  EventRoles,
} from '../../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../../tenant-context/guards/event-slug.guard';
import type {
  ResolvedEventContext,
  EventMembershipContext,
  TenantAuthenticatedRequest,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  type CreateMatchInput,
  CreateMatchSwaggerDto,
  createMatchSchema,
  type ListMatchesQuery,
  listMatchesQuerySchema,
  type MatchExceptionInput,
  MatchExceptionSwaggerDto,
  matchExceptionSchema,
  matchUuidParamSchema,
  type OfficializeMatchResultInput,
  officializeMatchResultSchema,
  ScoreUpdateSwaggerDto,
  type SubmitMatchResultInput,
  submitMatchResultSchema,
  type SyncScoreBatchInput,
  SyncScoreBatchSwaggerDto,
  syncScoreBatchSchema,
  type UnlockMatchCascadeInput,
  UnlockMatchCascadeSwaggerDto,
  unlockMatchCascadeSchema,
  type UpdateLiveScoreInput,
  updateLiveScoreSchema,
  type UpdateMatchInput,
  updateMatchSchema,
  type VerifyMatchResultInput,
  VerifyMatchSwaggerDto,
  verifyMatchResultSchema,
} from '../dto/matches-scoring.schemas';
import type {
  MatchItem,
  ScoreBatchSyncResult,
  UnlockCascadeResult,
  UnlockImpactPreview,
} from '../interfaces/matches-scoring.interfaces';
import { MatchesScoringService } from '../services/matches-scoring.service';

@ApiTags('Matches & Scoring')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/matches')
export class TenantMatchesController {
  constructor(private readonly matchesScoringService: MatchesScoringService) {}

  @Get()
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'List matches in this event with filters' })
  async listMatches(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listMatchesQuerySchema)) query: ListMatchesQuery,
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem[]> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.listTenantMatches(event.id, query, actor, memberships);
  }

  @Get(':matchId')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Get single match detail in this event' })
  async getMatch(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.getTenantMatchById(event.id, matchId, actor, memberships);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Create match with manual bracket links, Bye auto-advance, and schedule conflict detection (FR-05.2, FR-14.2)',
  })
  @ApiBody({ type: CreateMatchSwaggerDto })
  @ApiResponse({ status: 201, description: 'Match created' })
  @ApiResponse({ status: 409, description: 'Schedule conflict detected' })
  @ApiResponse({ status: 422, description: 'Bracket cycle or validation error' })
  async createMatch(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createMatchSchema)) body: CreateMatchInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.createMatch(
      event.id,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':matchId')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Update match schedule, venue, bracket links, or slots' })
  async updateMatch(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(updateMatchSchema)) body: UpdateMatchInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.updateMatch(
      event.id,
      matchId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/obs-token/rotate')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Rotate 256-bit OBS Browser Source overlay token (PERM-OBS-01)' })
  async rotateObsToken(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ matchId: string; obsOverlayToken: string }> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.rotateObsToken(
      event.id,
      matchId,
      actor,
      extractRequestMetadata(request),
    );
  }

  // ===========================================================================
  // Live Scoring, Submission, Verification & Officialization (FR-06.2, FR-15.1)
  // ===========================================================================

  @Patch(':matchId/score')
  @EventRoles(EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Record live provisional score (Optimistic Lock + Idempotency-Key + Sport Scope + Bracket Lock)',
  })
  @ApiBody({ type: ScoreUpdateSwaggerDto })
  @ApiResponse({ status: 200, description: 'Live provisional score updated' })
  @ApiResponse({ status: 403, description: 'Outside assigned sport scope or match locked' })
  @ApiResponse({ status: 409, description: 'Optimistic lock or idempotency conflict' })
  async updateLiveScore(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(updateLiveScoreSchema)) body: UpdateLiveScoreInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.updateLiveScore(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractIdempotencyKey(request, body),
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/score/sync-batch')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Sync queued offline score mutations sequentially with idempotency & reconciliation response (FR-06.3)',
  })
  @ApiBody({ type: SyncScoreBatchSwaggerDto })
  @ApiResponse({
    status: 200,
    description:
      'Batch reconciliation summary with per-operation outcomes (applied/conflict/failed/skipped) and latestMatch',
  })
  async syncScoreBatch(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(syncScoreBatchSchema)) body: SyncScoreBatchInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ScoreBatchSyncResult> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.syncOfflineScoreBatch(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/submit')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Submit final match result -> result_status=submitted (validates multi-sport rules & no Knockout draw)',
  })
  @ApiBody({ type: ScoreUpdateSwaggerDto })
  async submitResult(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(submitMatchResultSchema)) body: SubmitMatchResultInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.submitMatchResult(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractIdempotencyKey(request, body),
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/verify')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Verify submitted result -> verified + ACID Auto-Advance winner/loser & open 30-min dispute window (FR-15.1)',
  })
  @ApiBody({ type: VerifyMatchSwaggerDto })
  async verifyResult(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(verifyMatchResultSchema)) body: VerifyMatchResultInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.verifyMatchResult(
      event.id,
      matchId,
      actor,
      body,
      extractIdempotencyKey(request, body),
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/officialize')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'Officialize verified result -> official (blocked if open dispute exists)',
  })
  @ApiBody({ type: VerifyMatchSwaggerDto })
  async officializeResult(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(officializeMatchResultSchema)) body: OfficializeMatchResultInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.officializeMatchResult(
      event.id,
      matchId,
      actor,
      body,
      extractIdempotencyKey(request, body),
      extractRequestMetadata(request),
    );
  }

  @Post(':matchId/exception')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'Record match exception: walkover, dq, cancelled, or postponed (FR-15.2)',
  })
  @ApiBody({ type: MatchExceptionSwaggerDto })
  async recordException(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(matchExceptionSchema)) body: MatchExceptionInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchItem> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.recordMatchException(
      event.id,
      matchId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get(':matchId/unlock-impact')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Compute dry-run Unlock Cascade Impact Preview & confirmation hash (FR-08.1, DEC-BIZ-009 Option A)',
  })
  async getUnlockImpact(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UnlockImpactPreview> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.getUnlockImpactPreview(event.id, matchId);
  }

  @Post(':matchId/unlock')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Execute Controlled Unlock Cascade in single ACID tx: reset downstream matches, clear placements, revoke E-Certs & audit',
  })
  @ApiBody({ type: UnlockMatchCascadeSwaggerDto })
  async unlockCascade(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(unlockMatchCascadeSchema)) body: UnlockMatchCascadeInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UnlockCascadeResult> {
    applyNoStoreHeaders(response);
    return this.matchesScoringService.unlockMatchCascade(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }
}
