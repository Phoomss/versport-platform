import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { type ListPublicEventsQuery, listPublicEventsQuerySchema } from '../dto/events.schemas';
import type { PaginatedPublicEvents, PublicEventProfile } from '../interfaces/events.interfaces';
import { EventsService } from '../services/events.service';

/**
 * Public Zero-Login Event Directory & Profile Controller (PERM-PUB-01).
 * - `GET /api/v1/public/events`: Public event directory (active & archived, isPublic=true only)
 * - `GET /api/v1/public/e/:slug`: Public event profile and theme config
 */
@ApiTags('Public Events')
@Public()
@Controller('public')
export class PublicEventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('events')
  @ApiOperation({
    summary:
      'List public events for the public directory (Zero-Login, active/archived & public only)',
  })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'archived'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Paginated public event directory returned' })
  listPublicEvents(
    @Query(new ZodValidationPipe(listPublicEventsQuerySchema)) query: ListPublicEventsQuery,
  ): Promise<PaginatedPublicEvents> {
    return this.eventsService.listPublicEvents(query);
  }

  @Get('e/:slug')
  @ApiOperation({
    summary:
      'Get public event profile and theme config (Zero-Login, active/archived & public only)',
  })
  @ApiResponse({ status: 200, description: 'Public event profile returned' })
  @ApiResponse({ status: 404, description: 'Event not found or not publicly accessible' })
  getPublicEvent(@Param('slug') slug: string): Promise<PublicEventProfile> {
    return this.eventsService.getPublicEventBySlug(slug);
  }
}
