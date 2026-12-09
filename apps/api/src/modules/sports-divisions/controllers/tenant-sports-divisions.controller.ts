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
  type CreateDivisionInput,
  CreateDivisionSwaggerDto,
  createDivisionSchema,
  type CreateSportInput,
  CreateSportSwaggerDto,
  createSportSchema,
  type ListSportsQuery,
  listSportsQuerySchema,
  sportUuidParamSchema,
  type UpdateDivisionInput,
  UpdateDivisionSwaggerDto,
  updateDivisionSchema,
  type UpdateSportInput,
  UpdateSportSwaggerDto,
  updateSportSchema,
} from '../dto/sports-divisions.schemas';
import type {
  DivisionItem,
  PaginatedSports,
  SportItem,
} from '../interfaces/sports-divisions.interfaces';
import { SportsDivisionsService } from '../services/sports-divisions.service';

@ApiTags('Sports & Divisions')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/sports')
export class TenantSportsDivisionsController {
  constructor(private readonly sportsDivisionsService: SportsDivisionsService) {}

  @Get()
  @ApiOperation({ summary: 'List sports with divisions in this event (PERM-CMS-01)' })
  async listSports(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listSportsQuerySchema)) query: ListSportsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedSports> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.listSports(event.id, query);
  }

  @Get(':sportId')
  @ApiOperation({ summary: 'Get single sport with its divisions' })
  async getSport(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SportItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.getSportById(event.id, sportId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create sport (FR-03.1; validates defaultVenueId tenant scope & XSS)' })
  @ApiBody({ type: CreateSportSwaggerDto })
  @ApiResponse({ status: 201, description: 'Sport created' })
  @ApiResponse({ status: 403, description: 'Cross-tenant defaultVenueId rejected' })
  @ApiResponse({ status: 409, description: 'Duplicate sport slug in event' })
  async createSport(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createSportSchema)) body: CreateSportInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SportItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.createSport(
      event.id,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':sportId')
  @ApiOperation({ summary: 'Update sport settings, quota, or sanitized rulesContent' })
  @ApiBody({ type: UpdateSportSwaggerDto })
  async updateSport(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Body(new ZodValidationPipe(updateSportSchema)) body: UpdateSportInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SportItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.updateSport(
      event.id,
      sportId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':sportId/rulebook')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload sport rulebook PDF (Magic Bytes validated — FR-03.1)' })
  async uploadRulebook(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SportItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.uploadSportRulebookPdf(
      event.id,
      sportId,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }

  @Post(':sportId/cover')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload sport cover image (Magic Bytes validated)' })
  async uploadCover(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SportItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.uploadSportCoverImage(
      event.id,
      sportId,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }

  @Delete(':sportId')
  @ApiOperation({ summary: 'Soft-delete sport via deleted_at (DEC-DB-003)' })
  async softDeleteSport(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ softDeleted: true; sportId: string }> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.softDeleteSport(
      event.id,
      sportId,
      actor,
      extractRequestMetadata(request),
    );
  }

  // ===========================================================================
  // Divisions nested under Sport (FR-03.2)
  // ===========================================================================

  @Get(':sportId/divisions')
  @ApiOperation({ summary: 'List divisions for a sport' })
  async listDivisions(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DivisionItem[]> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.listDivisionsBySport(event.id, sportId);
  }

  @Post(':sportId/divisions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Create competition division with format, third_place_rule, score_type, and versioned JSONB rules',
  })
  @ApiBody({ type: CreateDivisionSwaggerDto })
  @ApiResponse({ status: 201, description: 'Division created' })
  @ApiResponse({ status: 409, description: 'Duplicate division name in sport' })
  async createDivision(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Body(new ZodValidationPipe(createDivisionSchema)) body: CreateDivisionInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DivisionItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.createDivision(
      event.id,
      sportId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':sportId/divisions/:divisionId')
  @ApiOperation({
    summary: 'Update division configuration (blocks format/scoreType changes once matches exist)',
  })
  @ApiBody({ type: UpdateDivisionSwaggerDto })
  async updateDivision(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Param('divisionId', new ZodValidationPipe(sportUuidParamSchema)) divisionId: string,
    @Body(new ZodValidationPipe(updateDivisionSchema)) body: UpdateDivisionInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<DivisionItem> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.updateDivision(
      event.id,
      sportId,
      divisionId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Delete(':sportId/divisions/:divisionId')
  @ApiOperation({
    summary: 'Delete division (blocked with 409 if entries, matches, or placements exist)',
  })
  async deleteDivision(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('sportId', new ZodValidationPipe(sportUuidParamSchema)) sportId: string,
    @Param('divisionId', new ZodValidationPipe(sportUuidParamSchema)) divisionId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ deleted: true; divisionId: string }> {
    applyNoStoreHeaders(response);
    return this.sportsDivisionsService.deleteDivision(
      event.id,
      sportId,
      divisionId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
