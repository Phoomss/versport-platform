import { Module } from '@nestjs/common';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { MatchCheckinController } from './controllers/match-checkin.controller';
import { PublicMatchesController } from './controllers/public-matches.controller';
import { TenantMatchesController } from './controllers/tenant-matches.controller';
import { MatchCheckinService } from './services/match-checkin.service';
import { MatchesScoringService } from './services/matches-scoring.service';

/**
 * Domain Module: Matches & Scoring (FR-05.2, FR-05.4, FR-06.1, FR-06.2, FR-08.1, FR-14.2, FR-15.1, FR-15.2)
 * Scope: Manual bracket & schedule management, conflict detection, multi-sport score validation,
 *        6-state result machine (Optimistic Lock + Idempotency), ACID Auto-Advance,
 *        Bracket Lock & Controlled Unlock Cascade, OBS overlay tokens, and QR Match Roster Check-in.
 */
@Module({
  imports: [TenantContextModule, SportsDivisionsModule, VenuesModule, TeamsAthletesModule],
  controllers: [TenantMatchesController, MatchCheckinController, PublicMatchesController],
  providers: [MatchesScoringService, MatchCheckinService],
  exports: [MatchesScoringService, MatchCheckinService],
})
export class MatchesScoringModule {}
