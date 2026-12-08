import { Module } from '@nestjs/common';
import { SuperAdminGuard } from '../../common/guards';
import { AuthModule } from '../auth/auth.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { EventMembershipsController } from './controllers/event-memberships.controller';
import { PlatformEventMembershipsController } from './controllers/platform-event-memberships.controller';
import { PlatformUsersController } from './controllers/platform-users.controller';
import { SelfAccountController } from './controllers/self-account.controller';
import { EventMembershipsService } from './services/event-memberships.service';
import { PlatformUsersService } from './services/platform-users.service';
import { UserAuditService } from './services/user-audit.service';

/**
 * Domain Module: User Management
 * (SRS v1.1.0 FR-13.1, FR-13.3, PERM-ACC-01..03, DEC-SEC-001 Option A)
 *
 * Scope:
 * - Self account profile & cross-event active memberships (`/api/v1/users/me*`)
 * - Platform user lifecycle & Event Admin appointment (`/api/v1/admin/users*`, `/api/v1/admin/events/:eventId/memberships*`)
 * - Event-scoped membership management & Scorekeeper sport assignments (`/api/v1/e/:slug/memberships*`)
 */
@Module({
  imports: [AuthModule, TenantContextModule],
  controllers: [
    SelfAccountController,
    PlatformUsersController,
    PlatformEventMembershipsController,
    EventMembershipsController,
  ],
  providers: [SuperAdminGuard, UserAuditService, PlatformUsersService, EventMembershipsService],
  exports: [PlatformUsersService, EventMembershipsService],
})
export class UsersModule {}
