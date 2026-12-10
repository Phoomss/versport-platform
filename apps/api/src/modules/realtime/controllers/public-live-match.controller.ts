import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import type { Response } from 'express';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import type { LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from '../services/live-state.service';

/**
 * Public REST Polling Fallback & Reconnect Resync Endpoint (FR-07.1, NFR-02, BR-007).
 */
@ApiTags('Public Live Scoreboard')
@Public()
@Controller('public/e/:slug/matches')
export class PublicLiveMatchController {
  constructor(private readonly liveStateService: LiveStateService) {}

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
}
