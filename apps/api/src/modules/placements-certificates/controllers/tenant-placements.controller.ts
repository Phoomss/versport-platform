import { Body, Controller, Get, Param, Put, Req, Res, UseGuards } from '@nestjs/common';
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
  placementUuidParamSchema,
  type UpsertDivisionPlacementsInput,
  UpsertDivisionPlacementsSwaggerDto,
  upsertDivisionPlacementsSchema,
} from '../dto/placements.schemas';
import type { EventMedalTallyResponse, PlacementItem } from '../interfaces/placements.interfaces';
import { PlacementsService } from '../services/placements.service';

@ApiTags('Placements & Medal Tally')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug')
export class TenantPlacementsController {
  constructor(private readonly placementsService: PlacementsService) {}

  @Get('divisions/:divisionId/placements')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER, EVENT_ROLES.SCOREKEEPER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'List recorded placements for a division' })
  async listDivisionPlacements(
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @CurrentEvent() event: ResolvedEventContext,
    @Param('divisionId', new ZodValidationPipe(placementUuidParamSchema)) divisionId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlacementItem[]> {
    applyNoStoreHeaders(response);
    return this.placementsService.listDivisionPlacements(
      event.id,
      divisionId,
      resultAccess(event, actor, memberships),
    );
  }

  @Put('divisions/:divisionId/placements')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Record/update official division placements (supports shared 3rd place per division thirdPlaceRule — FR-08.3)',
  })
  @ApiBody({ type: UpsertDivisionPlacementsSwaggerDto })
  @ApiResponse({
    status: 200,
    description: 'Placements recorded and medal tally cache invalidated',
  })
  @ApiResponse({
    status: 409,
    description: 'Division matches not yet official or active E-Certs block removal',
  })
  @ApiResponse({ status: 422, description: 'Rank/medal mismatch or 3rd-place rule violation' })
  async upsertDivisionPlacements(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(placementUuidParamSchema)) divisionId: string,
    @Body(new ZodValidationPipe(upsertDivisionPlacementsSchema))
    body: UpsertDivisionPlacementsInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlacementItem[]> {
    applyNoStoreHeaders(response);
    return this.placementsService.upsertDivisionPlacements(
      event.id,
      divisionId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get('medals')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER, EVENT_ROLES.SCOREKEEPER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Get dynamic Olympic medal tally for this event (RULE-02)' })
  async getEventMedalTally(
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @CurrentEvent() event: ResolvedEventContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMedalTallyResponse> {
    applyNoStoreHeaders(response);
    const access = resultAccess(event, actor, memberships);
    const tally = await this.placementsService.getEventMedalTally(event.id);
    if (access.fullResults) return tally;
    return {
      ...tally,
      standings: tally.standings.filter((row) => access.teamIds.includes(row.teamId)),
    };
  }
}
