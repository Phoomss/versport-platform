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
  type CreateTeamInput,
  CreateTeamSwaggerDto,
  createTeamSchema,
  type ListTeamsQuery,
  listTeamsQuerySchema,
  teamUuidParamSchema,
  type UpdateTeamInput,
  UpdateTeamSwaggerDto,
  updateTeamSchema,
} from '../dto/teams.schemas';
import type { PaginatedTeams, TeamItem } from '../interfaces/teams.interfaces';
import { TeamsService } from '../services/teams.service';

@ApiTags('Teams')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/teams')
export class TenantTeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'List teams in this event (PERM-TEAM-01)' })
  async listTeams(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listTeamsQuerySchema)) query: ListTeamsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedTeams> {
    applyNoStoreHeaders(response);
    return this.teamsService.listTeams(event.id, query);
  }

  @Get(':teamId')
  @ApiOperation({ summary: 'Get single team in this event' })
  async getTeam(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TeamItem> {
    applyNoStoreHeaders(response);
    return this.teamsService.getTeamById(event.id, teamId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create team with unique name and hex color (FR-04.1)' })
  @ApiBody({ type: CreateTeamSwaggerDto })
  @ApiResponse({ status: 201, description: 'Team created' })
  @ApiResponse({ status: 409, description: 'Duplicate team name in event' })
  async createTeam(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createTeamSchema)) body: CreateTeamInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TeamItem> {
    applyNoStoreHeaders(response);
    return this.teamsService.createTeam(event.id, actor, body, extractRequestMetadata(request));
  }

  @Patch(':teamId')
  @ApiOperation({ summary: 'Update team name, shortName, or colorHex' })
  @ApiBody({ type: UpdateTeamSwaggerDto })
  async updateTeam(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Body(new ZodValidationPipe(updateTeamSchema)) body: UpdateTeamInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TeamItem> {
    applyNoStoreHeaders(response);
    return this.teamsService.updateTeam(
      event.id,
      teamId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':teamId/logo')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload team logo image (Magic Bytes + WebP compression)' })
  async uploadLogo(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<TeamItem> {
    applyNoStoreHeaders(response);
    return this.teamsService.uploadTeamLogo(
      event.id,
      teamId,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }

  @Delete(':teamId')
  @ApiOperation({ summary: 'Delete team (blocked with 409 if referenced by entries/athletes)' })
  async deleteTeam(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('teamId', new ZodValidationPipe(teamUuidParamSchema)) teamId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ deleted: true; teamId: string }> {
    applyNoStoreHeaders(response);
    return this.teamsService.deleteTeam(event.id, teamId, actor, extractRequestMetadata(request));
  }
}
