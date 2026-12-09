import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import type { PublicVenueQrLanding, VenueItem } from '../interfaces/venues.interfaces';
import { VenuesService } from '../services/venues.service';

@ApiTags('Public Venues')
@Public()
@Controller('public')
export class PublicVenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Get('e/:slug/venues')
  @ApiOperation({ summary: 'List public venues for an event (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Venue list returned' })
  listPublicVenues(@Param('slug') slug: string): Promise<VenueItem[]> {
    return this.venuesService.listPublicVenuesBySlug(slug);
  }

  @Get('venues/qr/:qrCodeToken')
  @ApiOperation({
    summary: 'Resolve Venue QR code landing page data (Zero-Login, FR-05.1, SRS-IF-UI-05)',
  })
  @ApiResponse({ status: 200, description: 'Venue landing & upcoming matches returned' })
  @ApiResponse({ status: 404, description: 'Invalid QR token or non-public event' })
  getVenueByQrToken(@Param('qrCodeToken') qrCodeToken: string): Promise<PublicVenueQrLanding> {
    return this.venuesService.getPublicVenueByQrToken(qrCodeToken);
  }
}
