import { Module } from '@nestjs/common';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PublicTeamsController } from './controllers/public-teams.controller';
import { TenantTeamsController } from './controllers/tenant-teams.controller';
import { TeamsService } from './services/teams.service';

/**
 * Domain Module: Teams & Athletes (FR-04.1, FR-04.2, FR-04.3, DEC-DB-004, DEC-BIZ-014)
 * Phase 1 Scope: Team CRUD, logo uploads, public listings, and cross-module tenant assertions.
 * Phase 2 Scope: Athlete registration (PDPA Consent, Quota, E-ID Signed JWT).
 */
@Module({
  imports: [TenantContextModule],
  controllers: [TenantTeamsController, PublicTeamsController],
  providers: [TeamsService],
  exports: [TeamsService],
})
export class TeamsAthletesModule {}
