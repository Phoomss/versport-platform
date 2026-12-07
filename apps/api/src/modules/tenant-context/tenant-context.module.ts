import { Module } from '@nestjs/common';

/**
 * Domain Module: Tenant Context (DEC-DB-001 Option A, DEC-SEC-006)
 * Scope: Resolve `:slug` -> `event_id`, validate Event lifecycle (`draft|active|archived`),
 *        provide request-scoped tenant context for Guards & TenantPrismaService.
 */
@Module({})
export class TenantContextModule {}
