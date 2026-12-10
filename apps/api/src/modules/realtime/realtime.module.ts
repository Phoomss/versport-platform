import { Global, Module } from '@nestjs/common';
import { ObsOverlayController } from './controllers/obs-overlay.controller';
import { PublicLiveMatchController } from './controllers/public-live-match.controller';
import { LiveScoreGateway } from './gateways/live-score.gateway';
import { LiveStateService } from './services/live-state.service';
import { RealtimePublisherService } from './services/realtime-publisher.service';

/**
 * Domain Module: Realtime (FR-07.1, FR-07.2, SRS-IF-COM-02, DEC-TECH-002, BR-007)
 * Global module so domain services can emit post-commit live updates via RealtimePublisherService
 * without introducing circular module dependencies.
 */
@Global()
@Module({
  controllers: [ObsOverlayController, PublicLiveMatchController],
  providers: [LiveStateService, RealtimePublisherService, LiveScoreGateway],
  exports: [LiveStateService, RealtimePublisherService],
})
export class RealtimeModule {}
