import { Module } from '@nestjs/common';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { PublicSportsDivisionsController } from './controllers/public-sports-divisions.controller';
import { TenantSportsDivisionsController } from './controllers/tenant-sports-divisions.controller';
import { SportsDivisionsService } from './services/sports-divisions.service';

/**
 * Domain Module: Sports & Divisions (FR-03.1, FR-03.2, BR-002)
 * Scope: Sports (Soft Delete, Rulebook PDF, XSS-sanitized rules), Divisions
 *        (knockout, round_robin, group_knockout, ranking, esports), score_type & JSONB rules.
 */
@Module({
  imports: [TenantContextModule, VenuesModule],
  controllers: [TenantSportsDivisionsController, PublicSportsDivisionsController],
  providers: [SportsDivisionsService],
  exports: [SportsDivisionsService],
})
export class SportsDivisionsModule {}
