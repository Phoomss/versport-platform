import { Module } from '@nestjs/common';
import { SuperAdminGuard } from '../../common/guards';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PlatformEventsController } from './controllers/platform-events.controller';
import { PlatformReportsController } from './controllers/platform-reports.controller';
import { PublicEventsController } from './controllers/public-events.controller';
import { TenantEventsController } from './controllers/tenant-events.controller';
import { EventsService } from './services/events.service';
import { PlatformReportsService } from './services/platform-reports.service';

/**
 * Domain Module: Events (FR-01.1, FR-01.2, FR-13.4, FR-16.1, BR-001)
 * Scope: Event CRUD, Theme Config Studio (schema_version), Event Cloning,
 *        Lifecycle state machine (`draft -> active -> archived`), public profile,
 *        and Super Admin cross-institution platform reports.
 */
@Module({
  imports: [TenantContextModule],
  controllers: [
    PlatformEventsController,
    PlatformReportsController,
    TenantEventsController,
    PublicEventsController,
  ],
  providers: [SuperAdminGuard, EventsService, PlatformReportsService],
  exports: [EventsService, PlatformReportsService],
})
export class EventsModule {}
