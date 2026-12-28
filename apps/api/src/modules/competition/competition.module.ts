import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { MatchesScoringModule } from '../matches-scoring/matches-scoring.module';
import { PlacementsCertificatesModule } from '../placements-certificates/placements-certificates.module';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { CompetitionController } from './competition.controller';
import { CompetitionService } from './competition.service';

@Module({
  imports: [
    TenantContextModule,
    EventsModule,
    MatchesScoringModule,
    SportsDivisionsModule,
    VenuesModule,
    PlacementsCertificatesModule,
  ],
  controllers: [CompetitionController],
  providers: [CompetitionService],
})
export class CompetitionModule {}
