import { Module } from '@nestjs/common';

/**
 * Domain Module: Audit (SRS-DATA-05, DEC-SEC-002)
 * Scope: Append-only `audit_logs` writer & query endpoints for Event Admin (tenant-scoped)
 *        and Super Admin (platform-scoped, including Break-Glass audit trail).
 */
@Module({})
export class AuditModule {}
