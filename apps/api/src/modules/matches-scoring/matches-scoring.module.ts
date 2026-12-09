import { Module } from '@nestjs/common';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { PublicMatchesController } from './controllers/public-matches.controller';
import { TenantMatchesController } from './controllers/tenant-matches.controller';
import { MatchesScoringService } from './services/matches-scoring.service';

/**
 * Domain Module: Matches & Scoring (FR-05.2, FR-05.4, FR-06.2, FR-08.1, FR-14.2, FR-15.1, FR-15.2)
 * Scope: Manual bracket & schedule management, conflict detection, multi-sport score validation,
 *        6-state result machine (Optimistic Lock + Idempotency), ACID Auto-Advance,
 *        Bracket Lock & Controlled Unlock Cascade, and OBS overlay tokens.
 */
@Module({
  imports: [TenantContextModule, SportsDivisionsModule, VenuesModule],
  controllers: [TenantMatchesController, PublicMatchesController],
  providers: [MatchesScoringService],
  exports: [MatchesScoringService],
})
export class MatchesScoringModule {}
