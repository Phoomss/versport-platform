import { Module } from '@nestjs/common';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { EntryAthletesController } from './controllers/entry-athletes.controller';
import { PublicEntriesController } from './controllers/public-entries.controller';
import { TenantEntriesController } from './controllers/tenant-entries.controller';
import { EntriesService } from './services/entries.service';

/**
 * Domain Module: Entries (FR-04.1, FR-04.2, FR-14.2, BR-002, DEC-BIZ-001, DEC-DB-004, NFR-06)
 * Scope: Division entries (team & individual sports), enrollment quotas (<= 32), seeding,
 *        group assignments, and row-locked `entry_athletes` roster quota management.
 */
@Module({
  imports: [TenantContextModule, SportsDivisionsModule, TeamsAthletesModule],
  controllers: [TenantEntriesController, EntryAthletesController, PublicEntriesController],
  providers: [EntriesService],
  exports: [EntriesService],
})
export class EntriesModule {}
