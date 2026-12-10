import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import type { PublicEventProfile } from '../interfaces/events.interfaces';
import { EventsService } from '../services/events.service';

/**
 * Public Zero-Login Event Profile Controller (`/api/v1/public/e/:slug` — PERM-PUB-01).
 */
@ApiTags('Public Events')
@Public()
@Controller('public/e/:slug')
export class PublicEventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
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
