import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { placementUuidParamSchema } from '../dto/placements.schemas';
import type { EventMedalTallyResponse, PlacementItem } from '../interfaces/placements.interfaces';
import { PlacementsService } from '../services/placements.service';

@ApiTags('Public Medal Tally & Placements')
@Public()
@Controller('public/e/:slug')
export class PublicPlacementsController {
  constructor(private readonly placementsService: PlacementsService) {}

  @Get('medals')
  @ApiOperation({
    summary:
      'Get real-time Olympic medal tally (Gold -> Silver -> Bronze -> Points) dynamically calculated from placements (Zero-Login, RULE-02)',
  })
  @ApiResponse({ status: 200, description: 'Olympic medal tally returned' })
  getPublicMedalTally(@Param('slug') slug: string): Promise<EventMedalTallyResponse> {
    return this.placementsService.getPublicMedalTallyBySlug(slug);
  }

  @Get('divisions/:divisionId/placements')
  @ApiOperation({ summary: 'List official medalists/placements for a division (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Division placements returned' })
  listPublicDivisionPlacements(
    @Param('slug') slug: string,
    @Param('divisionId', new ZodValidationPipe(placementUuidParamSchema)) divisionId: string,
  ): Promise<PlacementItem[]> {
    return this.placementsService.listPublicDivisionPlacements(slug, divisionId);
  }
}
