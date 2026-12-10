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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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
import {
  type CreateEntryInput,
  CreateEntrySwaggerDto,
  createEntrySchema,
  entryUuidParamSchema,
  type ListEntriesQuery,
  listEntriesQuerySchema,
  type UpdateEntryInput,
  UpdateEntrySwaggerDto,
  updateEntrySchema,
} from '../dto/entries.schemas';
import type { EntryItem } from '../interfaces/entries.interfaces';
import { EntriesService } from '../services/entries.service';

@ApiTags('Entries')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/divisions/:divisionId/entries')
export class TenantEntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({ summary: 'List enrolled team entries in a division (PERM-TEAM-01)' })
  async listEntries(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('divisionId', new ZodValidationPipe(entryUuidParamSchema)) divisionId: string,
    @Query(new ZodValidationPipe(listEntriesQuerySchema)) query: ListEntriesQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryItem[]> {
    applyNoStoreHeaders(response);
    return this.entriesService.listEntriesByDivision(event.id, divisionId, query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Enroll a team into a division with group/seed (max 32 active entries; 1/team for team sports)',
  })
  @ApiBody({ type: CreateEntrySwaggerDto })
  @ApiResponse({ status: 201, description: 'Entry created' })
  @ApiResponse({ status: 403, description: 'Cross-tenant team reference rejected' })
  @ApiResponse({ status: 409, description: 'Duplicate team enrollment or seed number' })
  @ApiResponse({ status: 422, description: 'Division capacity exceeded or validation error' })
  async createEntry(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(entryUuidParamSchema)) divisionId: string,
    @Body(new ZodValidationPipe(createEntrySchema)) body: CreateEntryInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryItem> {
    applyNoStoreHeaders(response);
    return this.entriesService.createEntry(
      event.id,
      divisionId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':entryId')
  @ApiOperation({ summary: 'Update entry groupName, seedNumber, or status' })
  @ApiBody({ type: UpdateEntrySwaggerDto })
  async updateEntry(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(entryUuidParamSchema)) divisionId: string,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Body(new ZodValidationPipe(updateEntrySchema)) body: UpdateEntryInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EntryItem> {
    applyNoStoreHeaders(response);
    return this.entriesService.updateEntry(
      event.id,
      divisionId,
      entryId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Delete(':entryId')
  @ApiOperation({ summary: 'Delete entry (blocked with 409 if referenced by matches/placements)' })
  async deleteEntry(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(entryUuidParamSchema)) divisionId: string,
    @Param('entryId', new ZodValidationPipe(entryUuidParamSchema)) entryId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ deleted: true; entryId: string }> {
    applyNoStoreHeaders(response);
    return this.entriesService.deleteEntry(
      event.id,
      divisionId,
      entryId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
