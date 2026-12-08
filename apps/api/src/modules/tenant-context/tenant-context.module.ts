import { Module } from '@nestjs/common';
import { EventLifecycleGuard } from './guards/event-lifecycle.guard';
import { EventRoleGuard } from './guards/event-role.guard';
import { EventSlugGuard } from './guards/event-slug.guard';
import { SportScopeGuard } from './guards/sport-scope.guard';
import { TeamScopeGuard } from './guards/team-scope.guard';
import { TenantContextService } from './services/tenant-context.service';

/**
 * Domain Module: Tenant Context (DEC-DB-001 Option A, DEC-SEC-006, SRS v1.1.0 §8.3)
 * Scope: Resolve `:slug` -> `event_id`, validate Event lifecycle (`draft|active|archived`),
 *        enforce Layer 3 (`EventRoleGuard`) and Layer 4 (`SportScopeGuard`, `TeamScopeGuard`),
 *        and provide request-scoped tenant context for Guards & TenantPrismaService.
 */
@Module({
  providers: [
    TenantContextService,
    EventSlugGuard,
    EventLifecycleGuard,
    EventRoleGuard,
    SportScopeGuard,
    TeamScopeGuard,
  ],
  exports: [
    TenantContextService,
    EventSlugGuard,
    EventLifecycleGuard,
    EventRoleGuard,
    SportScopeGuard,
    TeamScopeGuard,
  ],
})
export class TenantContextModule {}
