import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import type { Response } from 'express';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import type { LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from '../services/live-state.service';
import { SocialCardService } from '../services/social-card.service';

/**
 * Public REST Polling Fallback, Reconnect Resync & Social Share Card Endpoints
 * (FR-07.1, FR-09.2, NFR-02, BR-007).
 */
@ApiTags('Public Live Scoreboard')
@Public()
@Controller('public/e/:slug/matches')
export class PublicLiveMatchController {
  constructor(
    private readonly liveStateService: LiveStateService,
    private readonly socialCardService: SocialCardService,
  ) {}

  @Get(':matchId/live')
  @ApiOperation({
    summary:
      'Get full live match state snapshot for REST polling fallback & WebSocket reconnect resync (Zero-Login)',
  })
  @ApiResponse({ status: 200, description: 'Live match state returned with isProvisional flag' })
  @ApiResponse({ status: 404, description: 'Public event or match not found' })
  getPublicLiveMatch(
    @Param('slug') slug: string,
    @Param('matchId', new ZodValidationPipe(uuidSchema)) matchId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LiveMatchStatePayload> {
    applyNoStoreHeaders(response);
    return this.liveStateService.getPublicLiveMatch(slug, matchId);
  }

  @Get(':matchId/social-card.png')
  @ApiProduces('image/png')
  @ApiOperation({
    summary:
      'Render server-side 1200x630 match result Social Share Card PNG (FR-09.2, Zero-Chromium SVG->PNG via sharp)',
  })
  @ApiResponse({ status: 200, description: 'PNG image stream (1200x630)' })
  @ApiResponse({ status: 404, description: 'Public event or match not found' })
  async getMatchSocialCardPng(
    @Param('slug') slug: string,
    @Param('matchId', new ZodValidationPipe(uuidSchema)) matchId: string,
    @Res() response: Response,
  ): Promise<void> {
    const pngBuffer = await this.socialCardService.generateMatchSocialCardPng(slug, matchId);
    response.setHeader('Content-Type', 'image/png');
    response.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    response.setHeader('Content-Disposition', `inline; filename="match-${matchId}-card.png"`);
    response.status(200).send(pngBuffer);
  }
}
