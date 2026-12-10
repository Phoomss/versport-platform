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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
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
  disputeUuidParamSchema,
  type ListDisputesQuery,
  listDisputesQuerySchema,
  type ReviewDisputeInput,
  ReviewDisputeSwaggerDto,
  reviewDisputeSchema,
} from '../dto/disputes.schemas';
import type {
  DisputeAttachmentItem,
  DisputeItem,
  PaginatedDisputes,
} from '../interfaces/disputes.interfaces';
import { DisputesService } from '../services/disputes.service';

@ApiTags('Disputes')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/disputes')
export class TenantDisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Get()
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'List disputes (Team Manager sees own team only; Event Admin sees entire event)',
  })
  async listDisputes(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Query(new ZodValidationPipe(listDisputesQuerySchema)) query: ListDisputesQuery,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedDisputes> {
    applyNoStoreHeaders(response);
    return this.disputesService.listDisputes(
      event.id,
      actor,
      request.eventMemberships ?? [],
      query,
    );
  }

  @Get(':disputeId')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({ summary: 'Get dispute detail with short-lived private evidence Presigned URLs' })
  async getDispute(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('disputeId', new ZodValidationPipe(disputeUuidParamSchema)) disputeId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DisputeItem> {
    applyNoStoreHeaders(response);
    return this.disputesService.getDisputeById(
      event.id,
      disputeId,
      actor,
      request.eventMemberships ?? [],
    );
  }

  @Post(':disputeId/attachments')
  @HttpCode(HttpStatus.CREATED)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload additional private evidence file to an active dispute' })
  async uploadAttachment(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('disputeId', new ZodValidationPipe(disputeUuidParamSchema)) disputeId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DisputeAttachmentItem> {
    applyNoStoreHeaders(response);
    return this.disputesService.uploadDisputeAttachment(
      event.id,
      disputeId,
      actor,
      request.eventMemberships ?? [],
      file,
      extractRequestMetadata(request),
    );
  }

  @Patch(':disputeId/review')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiBody({ type: ReviewDisputeSwaggerDto })
  @ApiOperation({
    summary:
      'Review and decide dispute: open -> under_review -> upheld | dismissed (FR-15.3, PERM-DSP-02)',
  })
  @ApiResponse({ status: 200, description: 'Dispute status updated' })
  @ApiResponse({ status: 409, description: 'Dispute already resolved' })
  @ApiResponse({ status: 422, description: 'Missing mandatory decisionNote' })
  async reviewDispute(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('disputeId', new ZodValidationPipe(disputeUuidParamSchema)) disputeId: string,
    @Body(new ZodValidationPipe(reviewDisputeSchema)) body: ReviewDisputeInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DisputeItem> {
    applyNoStoreHeaders(response);
    return this.disputesService.reviewDispute(
      event.id,
      disputeId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }
}
