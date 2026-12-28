import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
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
import { resultAccess } from '../../tenant-context/competition-access';
import type {
  EventMembershipContext,
  ResolvedEventContext,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  type AutoScheduleInput,
  AutoScheduleSwaggerDto,
  autoScheduleInputSchema,
} from '../dto/auto-scheduler.schemas';
import { matchUuidParamSchema } from '../dto/matches-scoring.schemas';
import type {
  AutoScheduleCommitResponse,
  AutoSchedulePreviewResponse,
  DivisionStandingsResponse,
} from '../interfaces/auto-scheduler.interfaces';
import { AutoSchedulerService } from '../services/auto-scheduler.service';
import { StandingsService } from '../services/standings.service';

@ApiTags('Auto-Scheduler & Standings')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/divisions/:divisionId')
export class AutoSchedulerController {
  constructor(
    private readonly autoSchedulerService: AutoSchedulerService,
    private readonly standingsService: StandingsService,
  ) {}

  @Post('auto-schedule/preview')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Dry-run Auto-Scheduler (knockout / round_robin / group_knockout) with zero DB mutations (FR-05.3)',
  })
  @ApiBody({ type: AutoScheduleSwaggerDto })
  @ApiResponse({ status: 200, description: 'Schedule preview generated' })
  @ApiResponse({ status: 422, description: 'Insufficient entries or venue slots' })
  async previewAutoSchedule(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('divisionId', new ZodValidationPipe(matchUuidParamSchema)) divisionId: string,
    @Body(new ZodValidationPipe(autoScheduleInputSchema)) body: AutoScheduleInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AutoSchedulePreviewResponse> {
    applyNoStoreHeaders(response);
    return this.autoSchedulerService.previewAutoSchedule(event.id, divisionId, body);
  }

  @Post('auto-schedule/commit')
  @HttpCode(HttpStatus.CREATED)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Commit Auto-Scheduler plan in a single ACID transaction (creates matches, bracket links & slots)',
  })
  @ApiBody({ type: AutoScheduleSwaggerDto })
  @ApiResponse({ status: 201, description: 'Schedule committed to database' })
  @ApiResponse({ status: 409, description: 'Division already has matches or started matches' })
  @ApiResponse({ status: 422, description: 'Insufficient entries or venue slots' })
  async commitAutoSchedule(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(matchUuidParamSchema)) divisionId: string,
    @Body(new ZodValidationPipe(autoScheduleInputSchema)) body: AutoScheduleInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AutoScheduleCommitResponse> {
    applyNoStoreHeaders(response);
    return this.autoSchedulerService.commitAutoSchedule(
      event.id,
      divisionId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get('standings')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Get live division standings with Multi-Way Tie-Breaker flags' })
  async getTenantStandings(
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @CurrentEvent() event: ResolvedEventContext,
    @Param('divisionId', new ZodValidationPipe(matchUuidParamSchema)) divisionId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DivisionStandingsResponse> {
    applyNoStoreHeaders(response);
    return this.standingsService.getTenantStandings(
      event.id,
      divisionId,
      resultAccess(event, actor, memberships),
    );
  }
}
