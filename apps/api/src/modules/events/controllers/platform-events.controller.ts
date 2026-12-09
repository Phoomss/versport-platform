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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { CurrentUser, RequireSuperAdmin } from '../../../common/decorators';
import { SuperAdminGuard } from '../../../common/guards';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  type CloneEventInput,
  CloneEventSwaggerDto,
  cloneEventSchema,
  type CreateEventInput,
  CreateEventSwaggerDto,
  createEventSchema,
  eventUuidParamSchema,
  type ListPlatformEventsQuery,
  listPlatformEventsQuerySchema,
  type UpdateEventStatusInput,
  UpdateEventStatusSwaggerDto,
  updateEventStatusSchema,
} from '../dto/events.schemas';
import type {
  CloneEventResult,
  EventSummaryItem,
  PaginatedEvents,
  PlatformEventDetail,
} from '../interfaces/events.interfaces';
import { EventsService } from '../services/events.service';

/**
 * Platform Admin Events Controller (`/api/v1/admin/events*` — FR-01.1, FR-13.4, PERM-EVT-01).
 */
@ApiTags('Platform Events')
@ApiBearerAuth()
@RequireSuperAdmin()
@UseGuards(SuperAdminGuard)
@Controller('admin/events')
export class PlatformEventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List all events across institutions (PERM-EVT-01)' })
  @ApiResponse({ status: 200, description: 'Paginated list of events returned' })
  async listEvents(
    @Query(new ZodValidationPipe(listPlatformEventsQuerySchema)) query: ListPlatformEventsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedEvents> {
    applyNoStoreHeaders(response);
    return this.eventsService.listPlatformEvents(query);
  }

  @Get(':eventId')
  @ApiOperation({ summary: 'Get detailed platform view of a single event (PERM-EVT-01)' })
  @ApiResponse({ status: 200, description: 'Event detail returned' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async getEvent(
    @Param('eventId', new ZodValidationPipe(eventUuidParamSchema)) eventId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlatformEventDetail> {
    applyNoStoreHeaders(response);
    return this.eventsService.getPlatformEventById(eventId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new event in draft status with optional initial Event Admin' })
  @ApiBody({ type: CreateEventSwaggerDto })
  @ApiResponse({ status: 201, description: 'Event created' })
  @ApiResponse({ status: 409, description: 'Duplicate slug' })
  @ApiResponse({ status: 422, description: 'Validation failed or reserved slug' })
  async createEvent(
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createEventSchema)) body: CreateEventInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventSummaryItem> {
    applyNoStoreHeaders(response);
    return this.eventsService.createEvent(actor, body, extractRequestMetadata(request));
  }

  @Post(':eventId/clone')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Clone structural configuration (venues, sports, divisions, theme) from an existing event without copying athletes or matches',
  })
  @ApiBody({ type: CloneEventSwaggerDto })
  @ApiResponse({ status: 201, description: 'Event cloned successfully' })
  @ApiResponse({ status: 404, description: 'Source event not found' })
  @ApiResponse({ status: 409, description: 'Duplicate slug' })
  async cloneEvent(
    @Param('eventId', new ZodValidationPipe(eventUuidParamSchema)) sourceEventId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(cloneEventSchema)) body: CloneEventInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CloneEventResult> {
    applyNoStoreHeaders(response);
    return this.eventsService.cloneEvent(
      sourceEventId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':eventId/status')
  @ApiOperation({
    summary: 'Transition event lifecycle state (draft -> active -> archived; no hard delete)',
  })
  @ApiBody({ type: UpdateEventStatusSwaggerDto })
  @ApiResponse({ status: 200, description: 'Event status updated' })
  @ApiResponse({ status: 409, description: 'Invalid lifecycle state transition' })
  async updateEventStatus(
    @Param('eventId', new ZodValidationPipe(eventUuidParamSchema)) eventId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateEventStatusSchema)) body: UpdateEventStatusInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventSummaryItem> {
    applyNoStoreHeaders(response);
    return this.eventsService.updateEventStatus(
      eventId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }
}
