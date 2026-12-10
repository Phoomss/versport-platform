import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { AdminAthletesController } from './controllers/admin-athletes.controller';
import { PublicTeamsController } from './controllers/public-teams.controller';
import { TeamAthletesController } from './controllers/team-athletes.controller';
import { TenantTeamsController } from './controllers/tenant-teams.controller';
import { AthletesService } from './services/athletes.service';
import { EidJwtService } from './services/eid-jwt.service';
import { TeamsService } from './services/teams.service';

/**
 * Domain Module: Teams & Athletes (FR-04.1, FR-04.2, FR-04.3, FR-14.1, DEC-DB-004, DEC-BIZ-014)
 * Phase 1 Scope: Team CRUD, logo uploads, public listings, and cross-module tenant assertions.
 * Phase 2 Scope: Athlete registration (PDPA Consent, Window Guard, BR-005 duplicate check,
 *                Private Photo Storage, Event Admin Verification & Digital E-ID Signed JWT).
 */
@Module({
  imports: [TenantContextModule, AuthModule],
  controllers: [
    TenantTeamsController,
    PublicTeamsController,
    TeamAthletesController,
    AdminAthletesController,
  ],
  providers: [TeamsService, EidJwtService, AthletesService],
  exports: [TeamsService, AthletesService, EidJwtService],
})
export class TeamsAthletesModule {}
