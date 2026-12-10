import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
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
  type CreateDisputeInput,
  CreateDisputeSwaggerDto,
  createDisputeSchema,
  disputeUuidParamSchema,
} from '../dto/disputes.schemas';
import type { DisputeItem } from '../interfaces/disputes.interfaces';
import { DisputesService } from '../services/disputes.service';

@ApiTags('Disputes')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.TEAM_MANAGER, EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/matches/:matchId/disputes')
export class MatchDisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 5))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({ type: CreateDisputeSwaggerDto })
  @ApiOperation({
    summary:
      'Submit match result dispute within 30 minutes of verification with optional evidence files (FR-11.2, BR-008)',
  })
  @ApiResponse({ status: 201, description: 'Dispute submitted and match locked as disputed' })
  @ApiResponse({ status: 403, description: 'Team is not a participant in this match' })
  @ApiResponse({ status: 409, description: '30-minute window expired or match not verified' })
  async submitDispute(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('matchId', new ZodValidationPipe(disputeUuidParamSchema)) matchId: string,
    @Body(new ZodValidationPipe(createDisputeSchema)) body: CreateDisputeInput,
    @UploadedFiles() files: UploadedFilePayload[] | undefined,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DisputeItem> {
    applyNoStoreHeaders(response);
    return this.disputesService.submitDispute(
      event.id,
      matchId,
      actor,
      request.eventMemberships ?? [],
      body,
      files ?? [],
      extractRequestMetadata(request),
    );
  }
}
