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
  type CreateNewsInput,
  CreateNewsSwaggerDto,
  createNewsSchema,
  type ListAdminNewsQuery,
  listAdminNewsQuerySchema,
  newsUuidParamSchema,
  type UpdateNewsInput,
  UpdateNewsSwaggerDto,
  updateNewsSchema,
} from '../dto/news.schemas';
import type { NewsItem, PaginatedNews } from '../interfaces/news.interfaces';
import { NewsService } from '../services/news.service';

@ApiTags('News CMS')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/news')
export class TenantNewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  @ApiOperation({ summary: 'List event news articles (draft/scheduled/published/archived)' })
  async listNews(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listAdminNewsQuerySchema)) query: ListAdminNewsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedNews> {
    applyNoStoreHeaders(response);
    return this.newsService.listAdminNews(event.id, query);
  }

  @Get(':newsId')
  @ApiOperation({ summary: 'Get single news article in this event' })
  async getNews(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('newsId', new ZodValidationPipe(newsUuidParamSchema)) newsId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<NewsItem> {
    applyNoStoreHeaders(response);
    return this.newsService.getAdminNewsById(event.id, newsId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create news article with XSS HTML sanitization (FR-02.1)' })
  @ApiBody({ type: CreateNewsSwaggerDto })
  @ApiResponse({ status: 201, description: 'News created' })
  @ApiResponse({ status: 409, description: 'Duplicate news slug in event' })
  async createNews(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createNewsSchema)) body: CreateNewsInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<NewsItem> {
    applyNoStoreHeaders(response);
    return this.newsService.createNews(event.id, actor, body, extractRequestMetadata(request));
  }

  @Patch(':newsId')
  @ApiOperation({ summary: 'Update news article, status, pin, or ticker flag' })
  @ApiBody({ type: UpdateNewsSwaggerDto })
  async updateNews(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('newsId', new ZodValidationPipe(newsUuidParamSchema)) newsId: string,
    @Body(new ZodValidationPipe(updateNewsSchema)) body: UpdateNewsInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<NewsItem> {
    applyNoStoreHeaders(response);
    return this.newsService.updateNews(
      event.id,
      newsId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':newsId/cover')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload news cover image (Magic Bytes + WebP compression)' })
  async uploadCover(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('newsId', new ZodValidationPipe(newsUuidParamSchema)) newsId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<NewsItem> {
    applyNoStoreHeaders(response);
    return this.newsService.uploadNewsCover(
      event.id,
      newsId,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }

  @Delete(':newsId')
  @ApiOperation({ summary: 'Soft-delete news article via deleted_at (DEC-DB-003)' })
  async softDeleteNews(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('newsId', new ZodValidationPipe(newsUuidParamSchema)) newsId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ softDeleted: true; newsId: string }> {
    applyNoStoreHeaders(response);
    return this.newsService.softDeleteNews(
      event.id,
      newsId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
