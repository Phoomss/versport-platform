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
import { TeamScopeGuard } from '../../tenant-context/guards/team-scope.guard';
import type {
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  athleteUuidParamSchema,
  type BulkImportAthletesInput,
  BulkImportAthletesSwaggerDto,
  bulkImportAthletesSchema,
  type CreateAthleteInput,
  CreateAthleteSwaggerDto,
  createAthleteSchema,
  type ListAthletesQuery,
  listAthletesQuerySchema,
  type UpdateAthleteInput,
  UpdateAthleteSwaggerDto,
  updateAthleteSchema,
} from '../dto/athletes.schemas';
import { teamUuidParamSchema } from '../dto/teams.schemas';
import type {
  AthleteEidCard,
  AthleteItem,
  BulkImportAthletesResult,
  PaginatedAthletes,
} from '../interfaces/athletes.interfaces';
import { AthletesService } from '../services/athletes.service';

@ApiTags('Athletes')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.TEAM_MANAGER, EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard, TeamScopeGuard)
@Controller('e/:slug/teams/:teamId/athletes')
export class TeamAthletesController {
  constructor(private readonly athletesService: AthletesService) {}

  @Get()
  @ApiOperation({ summary: 'List athletes registered under this team (PERM-ATH-01)' })
  async listTeamAthletes(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Query(new ZodValidationPipe(listAthletesQuerySchema)) query: ListAthletesQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedAthletes> {
    applyNoStoreHeaders(response);
    return this.athletesService.listAthletes(event.id, query, teamId);
  }

  @Get(':athleteId')
  @ApiOperation({ summary: 'Get single athlete detail with short-lived private photo URL' })
  async getTeamAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.getAthleteById(event.id, athleteId, teamId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Register athlete under team (enforces PDPA consent, registration window & cross-team BR-005 duplicate check)',
  })
  @ApiBody({ type: CreateAthleteSwaggerDto })
  @ApiResponse({
    status: 201,
    description: 'Athlete registered (pending Event Admin verification)',
  })
  @ApiResponse({ status: 403, description: 'Registration window closed or cross-team forbidden' })
  @ApiResponse({ status: 409, description: 'Duplicate student code in event (BR-005)' })
  @ApiResponse({ status: 422, description: 'Missing PDPA consent or validation error' })
  async createAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Body(new ZodValidationPipe(createAthleteSchema)) body: CreateAthleteInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.createAthlete(
      event.id,
      teamId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Post('bulk-import')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Bulk import athletes under a team (FR-04.2: supports atomic & partial modes with BR-005 duplicate protection)',
  })
  @ApiBody({ type: BulkImportAthletesSwaggerDto })
  @ApiResponse({ status: 201, description: 'Athletes bulk-imported with summary report' })
  @ApiResponse({ status: 403, description: 'Registration window closed or cross-team forbidden' })
  @ApiResponse({
    status: 409,
    description: 'Duplicate student code detected in atomic mode (BR-005)',
  })
  @ApiResponse({ status: 422, description: 'Missing PDPA consent or validation error' })
  async bulkImportAthletes(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Body(new ZodValidationPipe(bulkImportAthletesSchema)) body: BulkImportAthletesInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<BulkImportAthletesResult> {
    applyNoStoreHeaders(response);
    return this.athletesService.bulkImportAthletes(
      event.id,
      teamId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':athleteId')
  @ApiOperation({
    summary: 'Update athlete profile (identity changes reset verification for Team Manager)',
  })
  @ApiBody({ type: UpdateAthleteSwaggerDto })
  async updateAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Body(new ZodValidationPipe(updateAthleteSchema)) body: UpdateAthleteInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.updateAthlete(
      event.id,
      teamId,
      athleteId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':athleteId/photo')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload athlete ID photo to private bucket (Magic Bytes + WebP compression)',
  })
  async uploadAthletePhoto(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.uploadAthletePhoto(
      event.id,
      teamId,
      athleteId,
      actor,
      request.eventMemberships ?? [],
      file,
      extractRequestMetadata(request),
    );
  }

  @Get(':athleteId/e-id')
  @ApiOperation({ summary: 'Get active Digital E-ID payload & Signed QR JWT (FR-04.3)' })
  @ApiResponse({ status: 200, description: 'Digital E-ID card payload' })
  @ApiResponse({ status: 409, description: 'Athlete is not yet verified by Event Admin' })
  async getAthleteEid(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteEidCard> {
    applyNoStoreHeaders(response);
    return this.athletesService.getAthleteEidCard(event.id, athleteId, teamId);
  }
}
