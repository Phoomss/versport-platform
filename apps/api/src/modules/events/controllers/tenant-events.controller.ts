import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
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
import type { Request, Response } from 'express';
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
import type { ResolvedEventContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type { EventAssetType } from '../constants/events.constants';
import {
  eventAssetTypeSchema,
  type UpdateEventSettingsInput,
  UpdateEventSettingsSwaggerDto,
  updateEventSettingsSchema,
} from '../dto/events.schemas';
import type { EventSummaryItem, UploadedFilePayload } from '../interfaces/events.interfaces';
import { EventsService } from '../services/events.service';

/**
 * Tenant Event Settings & Theme Studio Controller
 * (`/api/v1/e/:slug/settings`, `/api/v1/e/:slug/assets/:assetType` — FR-01.2, PERM-EVT-02, DEC-BIZ-013).
 */
@ApiTags('Event Settings & Theme Studio')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug')
export class TenantEventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('settings')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Get event settings & theme config (Event Admin full access; Team Manager read-only preview per DEC-BIZ-013)',
  })
  @ApiResponse({ status: 200, description: 'Event settings returned' })
  async getSettings(
    @CurrentEvent() event: ResolvedEventContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventSummaryItem> {
    applyNoStoreHeaders(response);
    return this.eventsService.getTenantEventSettings(event.id);
  }

  @Patch('settings')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'Update event metadata, registration window, team label, and theme_config JSONB',
  })
  @ApiBody({ type: UpdateEventSettingsSwaggerDto })
  @ApiResponse({ status: 200, description: 'Event settings updated' })
  @ApiResponse({ status: 403, description: 'Forbidden — Event Admin required' })
  @ApiResponse({ status: 422, description: 'Validation failed' })
  async updateSettings(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateEventSettingsSchema)) body: UpdateEventSettingsInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventSummaryItem> {
    applyNoStoreHeaders(response);
    return this.eventsService.updateTenantEventSettings(
      event.id,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post('assets/:assetType')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary:
      'Upload event branding image (logo | hero_banner | favicon | social_card_logo | social_card_bg) with Magic Bytes check & async WebP compression',
  })
  @ApiResponse({ status: 200, description: 'Asset uploaded and event updated' })
  @ApiResponse({ status: 422, description: 'Invalid file type or size (> 2MB)' })
  async uploadAsset(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('assetType', new ZodValidationPipe(eventAssetTypeSchema)) assetType: EventAssetType,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ assetType: EventAssetType; url: string; key: string; mimeType: string }> {
    applyNoStoreHeaders(response);
    return this.eventsService.uploadEventAsset(
      event.id,
      assetType,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }
}
