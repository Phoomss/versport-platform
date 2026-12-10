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
import type { Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  AllowSuperAdmin,
  CurrentEvent,
  EventRoles,
} from '../../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../../tenant-context/guards/event-slug.guard';
import type {
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  type ConfirmCheckinInput,
  ConfirmCheckinSwaggerDto,
  confirmCheckinSchema,
  type VerifyQrCheckinInput,
  VerifyQrCheckinSwaggerDto,
  verifyQrCheckinSchema,
} from '../dto/checkin.schemas';
import { matchUuidParamSchema } from '../dto/matches-scoring.schemas';
import type {
  MatchCheckinConfirmation,
  MatchRosterView,
  VerifiedQrAthleteResult,
} from '../interfaces/checkin.interfaces';
import { MatchCheckinService } from '../services/match-checkin.service';

@ApiTags('Match Check-in')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.SCOREKEEPER, EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/matches/:matchId')
export class MatchCheckinController {
  constructor(private readonly matchCheckinService: MatchCheckinService) {}

  @Get('roster')
  @ApiOperation({
    summary: 'Get eligible entry rosters and check-in statuses for a match (FR-06.1, PERM-MAT-01)',
  })
  async getMatchRoster(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchRosterView> {
    applyNoStoreHeaders(response);
    return this.matchCheckinService.getMatchRoster(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
    );
  }

  @Post('check-in/verify-qr')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Verify athlete Digital E-ID QR JWT for this match and return short-lived photo Presigned URL (RISK-18)',
  })
  @ApiBody({ type: VerifyQrCheckinSwaggerDto })
  @ApiResponse({ status: 200, description: 'E-ID verified and athlete eligible for match' })
  @ApiResponse({
    status: 403,
    description: 'Unverified athlete, non-participant, cross-event E-ID, or wrong sport',
  })
  @ApiResponse({ status: 422, description: 'Invalid, expired, or revoked E-ID JWT' })
  async verifyQr(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(verifyQrCheckinSchema)) body: VerifyQrCheckinInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VerifiedQrAthleteResult> {
    applyNoStoreHeaders(response);
    return this.matchCheckinService.verifyQrForMatch(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body.token,
    );
  }

  @Post('check-in/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Confirm athlete match check-in via QR or manual fallback (blocks duplicate check-in with 409)',
  })
  @ApiBody({ type: ConfirmCheckinSwaggerDto })
  @ApiResponse({ status: 200, description: 'Athlete checked in and recorded in match_rosters' })
  @ApiResponse({ status: 409, description: 'Athlete already checked in or match cancelled' })
  async confirmCheckin(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(matchUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(confirmCheckinSchema)) body: ConfirmCheckinInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MatchCheckinConfirmation> {
    applyNoStoreHeaders(response);
    return this.matchCheckinService.confirmCheckin(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }
}
