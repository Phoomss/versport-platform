import {
  Body,
  Controller,
  Delete,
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
import type { Request, Response } from 'express';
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
import type { ResolvedEventContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  type ListTenantMediaQuery,
  listTenantMediaQuerySchema,
  mediaUuidParamSchema,
  type UpdateMediaCategoryInput,
  UpdateMediaCategorySwaggerDto,
  updateMediaCategorySchema,
  type UploadMediaInput,
  UploadMediaSwaggerDto,
  uploadMediaBodySchema,
} from '../dto/media.schemas';
import type { MediaAssetItem, PaginatedMediaAssets } from '../interfaces/media.interfaces';
import { MediaService } from '../services/media.service';

@ApiTags('Media Gallery')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/media')
export class TenantMediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @ApiOperation({ summary: 'List gallery media assets for this event (PERM-CMS-01)' })
  async listMedia(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listTenantMediaQuerySchema)) query: ListTenantMediaQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedMediaAssets> {
    applyNoStoreHeaders(response);
    return this.mediaService.listTenantMedia(event.id, query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadMediaSwaggerDto })
  @ApiOperation({
    summary:
      'Upload gallery image linked to event (and optional matchId/newsId) with async WebP <= 300KB compression (FR-02.2)',
  })
  @ApiResponse({ status: 201, description: 'Media asset uploaded' })
  async uploadMedia(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Body(new ZodValidationPipe(uploadMediaBodySchema)) body: UploadMediaInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MediaAssetItem> {
    applyNoStoreHeaders(response);
    return this.mediaService.uploadMediaAsset(
      event.id,
      actor,
      file,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get('categories')
  @ApiOperation({ summary: 'List categories assigned to images in this event' })
  async listCategories(
    @CurrentEvent() event: ResolvedEventContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<string[]> {
    applyNoStoreHeaders(response);
    return this.mediaService.listCategories(event.id);
  }

  @Patch(':mediaId/category')
  @ApiOperation({ summary: 'Change or clear the category of a gallery image' })
  @ApiBody({ type: UpdateMediaCategorySwaggerDto })
  async updateCategory(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('mediaId', new ZodValidationPipe(mediaUuidParamSchema)) mediaId: string,
    @Body(new ZodValidationPipe(updateMediaCategorySchema)) body: UpdateMediaCategoryInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MediaAssetItem> {
    applyNoStoreHeaders(response);
    return this.mediaService.updateCategory(
      event.id,
      mediaId,
      body.category,
      actor,
      extractRequestMetadata(request),
    );
  }

  @Delete(':mediaId')
  @ApiOperation({ summary: 'Soft-delete gallery media asset (DEC-DB-003)' })
  async softDeleteMedia(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('mediaId', new ZodValidationPipe(mediaUuidParamSchema)) mediaId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ softDeleted: true; mediaId: string }> {
    applyNoStoreHeaders(response);
    return this.mediaService.softDeleteMedia(
      event.id,
      mediaId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
