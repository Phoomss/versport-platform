import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { EVENT_ROLES, uuidSchema } from '@versport/shared';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../common/utils/no-store.util';
import type { AuthenticatedUser } from '../auth/interfaces/auth.interfaces';
import {
  CurrentEvent,
  CurrentEventMemberships,
  EventRoles,
} from '../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../tenant-context/guards/event-slug.guard';
import type {
  ResolvedEventContext,
  EventMembershipContext,
} from '../tenant-context/interfaces/tenant-context.interfaces';
import { CompetitionService } from './competition.service';

@ApiTags('Competition workspaces')
@ApiBearerAuth()
@ApiParam({ name: 'slug', type: String, required: true })
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/competition')
export class CompetitionController {
  constructor(private readonly competition: CompetitionService) {}

  @Get('scorekeeper')
  @ApiOperation({
    summary: 'Read event branding, assigned sports, divisions and venues for scoring',
  })
  @EventRoles(EVENT_ROLES.SCOREKEEPER)
  scorekeeper(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @Res({ passthrough: true }) response: Response,
  ) {
    applyNoStoreHeaders(response);
    return this.competition.scorekeeper(event.id, actor, memberships);
  }

  @Get('teams/:teamId')
  @ApiOperation({ summary: 'Read fixtures, entries and results for one managed team' })
  @EventRoles(EVENT_ROLES.TEAM_MANAGER)
  team(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @CurrentEventMemberships() memberships: EventMembershipContext[],
    @Param('teamId', new ZodValidationPipe(uuidSchema)) teamId: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    applyNoStoreHeaders(response);
    return this.competition.team(event.id, actor, memberships, teamId);
  }
}
