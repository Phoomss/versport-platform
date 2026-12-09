import { Module } from '@nestjs/common';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PublicEntriesController } from './controllers/public-entries.controller';
import { TenantEntriesController } from './controllers/tenant-entries.controller';
import { EntriesService } from './services/entries.service';

/**
 * Domain Module: Entries (FR-04.1, FR-14.2, BR-002, NFR-06)
 * Scope: Division entries, team enrollment quotas (<= 32), seeding, and group assignments.
 */
@Module({
  imports: [TenantContextModule, SportsDivisionsModule, TeamsAthletesModule],
  controllers: [TenantEntriesController, PublicEntriesController],
  providers: [EntriesService],
  exports: [EntriesService],
})
export class EntriesModule {}
