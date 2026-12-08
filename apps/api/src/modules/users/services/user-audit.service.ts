import { Injectable, Logger } from '@nestjs/common';
import type { Prisma, TransactionClient } from '@versport/database';
import {
  normalizeIpAddress,
  type RequestMetadata,
} from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type { UserAuditAction } from '../constants/users.constants';

export interface UserAuditPayload {
  action: UserAuditAction;
  actorUserId?: string | null;
  targetTable: 'users' | 'event_memberships' | 'scorekeeper_assignments';
  targetId?: string | null;
  oldValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  reason?: string | null;
  metadata?: RequestMetadata;
}

/**
 * Dual-Scope Append-Only Audit Writer for User Management (FR-11.1, SRS-DATA-05, NFR-04).
 *
 * - Platform actions write `eventId = null` via `prisma.platform`.
 * - Tenant actions write `eventId = <resolved_event_id>` inside the caller's active `withTenant`
 *   transaction so mutations and audit entries commit or roll back atomically.
 * - Never writes password hashes, raw tokens, or MFA secrets.
 */
@Injectable()
export class UserAuditService {
  private readonly logger = new Logger(UserAuditService.name);

  constructor(private readonly prisma: TenantPrismaService) {}

  async logPlatform(entry: UserAuditPayload): Promise<void> {
    try {
      await this.prisma.platform.auditLog.create({
        data: this.buildRecord(null, entry),
      });
    } catch (error) {
      this.logger.error(
        `Failed to write platform user audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  async logTenantTx(
    tx: TransactionClient,
    eventId: string,
    entry: UserAuditPayload,
  ): Promise<void> {
    await tx.auditLog.create({
      data: this.buildRecord(eventId, entry),
    });
  }

  /**
   * Persists a security denial event inside its own tenant transaction so the audit record
   * survives when the main request is rejected with 403/404.
   */
  async logTenantSecurityEvent(eventId: string, entry: UserAuditPayload): Promise<void> {
    try {
      await this.prisma.withTenant(eventId, async (tx) => {
        await tx.auditLog.create({
          data: this.buildRecord(eventId, entry),
        });
      });
    } catch (error) {
      this.logger.error(
        `Failed to write tenant security audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  private buildRecord(
    eventId: string | null,
    entry: UserAuditPayload,
  ): Prisma.AuditLogUncheckedCreateInput {
    return {
      eventId,
      userId: entry.actorUserId ?? null,
      action: entry.action,
      targetTable: entry.targetTable,
      targetId: entry.targetId ?? null,
      oldValue: entry.oldValue
        ? ({ schema_version: 1, ...entry.oldValue } as Prisma.InputJsonValue)
        : undefined,
      newValue: entry.newValue
        ? ({ schema_version: 1, ...entry.newValue } as Prisma.InputJsonValue)
        : undefined,
      reason: entry.reason ?? null,
      ipAddress: normalizeIpAddress(entry.metadata?.ipAddress),
      userAgent: entry.metadata?.userAgent?.slice(0, 512) ?? null,
    };
  }
}
