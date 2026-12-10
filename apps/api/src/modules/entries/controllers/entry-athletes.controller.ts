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
  type AddEntryAthleteInput,
  AddEntryAthleteSwaggerDto,
  addEntryAthleteSchema,
  entryUuidParamSchema,
  type UpdateEntryAthleteInput,
  UpdateEntryAthleteSwaggerDto,
  updateEntryAthleteSchema,
} from '../dto/entries.schemas';
import type { EntryAthleteItem, EntryRosterSummary } from '../interfaces/entries.interfaces';
import { EntriesService } from '../services/entries.service';

@ApiTags('Entry Roster')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/entries/:entryId/athletes')
export class EntryAthletesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({
    summary: 'List athletes assigned to an entry roster along with sport min/max quota summary',
  })
  async listEntryAthletes(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryRosterSummary> {
    applyNoStoreHeaders(response);
    return this.entriesService.listEntryAthletes(
      event.id,
      entryId,
      actor,
      request.eventMemberships ?? [],
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Add athlete to entry roster with row-level lock (FOR UPDATE) & sport maxAthletesPerTeam quota check (FR-04.2)',
  })
  @ApiBody({ type: AddEntryAthleteSwaggerDto })
  @ApiResponse({ status: 201, description: 'Athlete added to entry roster' })
  @ApiResponse({ status: 403, description: 'Outside team scope or registration window closed' })
  @ApiResponse({ status: 409, description: 'Athlete already in entry roster' })
  @ApiResponse({ status: 422, description: 'Team roster quota exceeded' })
  async addEntryAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Body(new ZodValidationPipe(addEntryAthleteSchema)) body: AddEntryAthleteInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryAthleteItem> {
    applyNoStoreHeaders(response);
    return this.entriesService.addAthleteToEntry(
      event.id,
      entryId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':athleteId')
  @ApiOperation({ summary: 'Update athlete role or status in entry roster' })
  @ApiBody({ type: UpdateEntryAthleteSwaggerDto })
  async updateEntryAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Param('athleteId', new ZodValidationPipe(entryUuidParamSchema)) athleteId: string,
    @Body(new ZodValidationPipe(updateEntryAthleteSchema)) body: UpdateEntryAthleteInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryAthleteItem> {
    applyNoStoreHeaders(response);
    return this.entriesService.updateEntryAthlete(
      event.id,
      entryId,
      athleteId,
      actor,
      request.eventMemberships ?? [],
      body,
      extractRequestMetadata(request),
    );
  }

  @Delete(':athleteId')
  @ApiOperation({
    summary: 'Remove athlete from entry roster (blocked with 409 if already checked in to a match)',
  })
  async removeEntryAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Param('athleteId', new ZodValidationPipe(entryUuidParamSchema)) athleteId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ removed: true; entryId: string; athleteId: string }> {
    applyNoStoreHeaders(response);
    return this.entriesService.removeEntryAthlete(
      event.id,
      entryId,
      athleteId,
      actor,
      request.eventMemberships ?? [],
      extractRequestMetadata(request),
    );
  }
}
