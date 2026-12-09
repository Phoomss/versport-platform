import { Module } from '@nestjs/common';
import { SuperAdminGuard } from '../../common/guards';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PlatformEventsController } from './controllers/platform-events.controller';
import { PublicEventsController } from './controllers/public-events.controller';
import { TenantEventsController } from './controllers/tenant-events.controller';
import { EventsService } from './services/events.service';

/**
 * Domain Module: Events (FR-01.1, FR-01.2, FR-13.4, BR-001)
 * Scope: Event CRUD, Theme Config Studio (schema_version), Event Cloning,
 *        Lifecycle state machine (`draft -> active -> archived`), and public profile.
 */
@Module({
  imports: [TenantContextModule],
  controllers: [PlatformEventsController, TenantEventsController, PublicEventsController],
  providers: [SuperAdminGuard, EventsService],
  exports: [EventsService],
})
export class EventsModule {}
