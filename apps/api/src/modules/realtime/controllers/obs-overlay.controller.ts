import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../../../common/decorators';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import type { ObsOverlayPayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from '../services/live-state.service';

/**
 * OBS Browser Source Overlay Backend Controller (FR-07.2, PERM-OBS-01, BR-007).
 *
 * Excluded from `/api/v1` global prefix in `main.ts` so OBS Studio can consume
 * `GET /obs/overlay/:token` directly with frame-ancestors enabled and no X-Frame-Options block.
 */
@ApiTags('OBS Overlay')
@Public()
@Controller('obs/overlay')
export class ObsOverlayController {
  constructor(private readonly liveStateService: LiveStateService) {}

  @Get(':token')
  @ApiOperation({
    summary:
      'Fetch live OBS Browser Source overlay state via active 256-bit token (sets frame-ancestors * for OBS)',
  })
  @ApiResponse({ status: 200, description: 'Live OBS overlay payload returned' })
  @ApiResponse({ status: 404, description: 'Invalid or rotated OBS overlay token' })
  async getObsOverlay(
    @Param('token') token: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ObsOverlayPayload> {
    // Allow embedding inside OBS Studio Browser Source / broadcast switchers (FR-07.2)
    response.removeHeader('X-Frame-Options');
    response.setHeader('Content-Security-Policy', 'frame-ancestors *');
    applyNoStoreHeaders(response);
    return this.liveStateService.getObsOverlayByToken(token);
  }
}
