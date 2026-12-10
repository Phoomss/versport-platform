import { Global, Module } from '@nestjs/common';
import { SuperAdminGuard } from '../../common/guards';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PlatformAuditController } from './controllers/platform-audit.controller';
import { TenantAuditController } from './controllers/tenant-audit.controller';
import { AuditService } from './services/audit.service';

/**
 * Domain Module: Audit (FR-11.1, PERM-AUD-01, SRS-DATA-05, DEC-SEC-002)
 * Scope: Append-only `audit_logs` central writer & query endpoints for Event Admin
 *        (tenant-scoped) and Super Admin (platform-scoped, including Break-Glass trail).
 */
@Global()
@Module({
  imports: [TenantContextModule],
  controllers: [TenantAuditController, PlatformAuditController],
  providers: [SuperAdminGuard, AuditService],
  exports: [AuditService],
})
export class AuditModule {}
