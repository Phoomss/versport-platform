import { Injectable, Logger, UnprocessableEntityException } from '@nestjs/common';
import type { Prisma, TransactionClient } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES } from '@versport/shared';
import { normalizeIpAddress } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type { ListPlatformAuditLogsQuery, ListTenantAuditLogsQuery } from '../dto/audit.schemas';
import type {
  AuditLogItem,
  AuditRecordInput,
  PaginatedAuditLogs,
} from '../interfaces/audit.interfaces';

const SENSITIVE_KEY_PATTERN =
  /(password|passwd|secret|token|authorization|cookie|mfa_secret|mfasecret|private_key)/i;

/**
 * Central Append-Only Audit Service (FR-11.1, PERM-AUD-01, SRS-DATA-05, DEC-SEC-002).
 *
 * - Platform events write `eventId = null` via `prisma.platform`.
 * - Tenant mutations write inside the active `withTenant` transaction so changes & audit commit atomically.
 * - Security denials use `recordTenantStandalone` so audit evidence persists even when a request returns 403/404.
 * - Automatically strips sensitive credential/token keys from `oldValue` and `newValue`.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: TenantPrismaService) {}

  async recordPlatform(entry: AuditRecordInput): Promise<void> {
    try {
      await this.prisma.platform.auditLog.create({
        data: this.buildCreateInput(null, entry),
      });
    } catch (error) {
      this.logger.error(
        `Failed to write platform audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  async recordTenantTx(
    tx: TransactionClient,
    eventId: string,
    entry: AuditRecordInput,
  ): Promise<void> {
    if (entry.isBreakGlass && !entry.reason?.trim()) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Break-glass actions require a non-empty audit reason',
      });
    }

    await tx.auditLog.create({
      data: this.buildCreateInput(eventId, entry),
    });
  }

  async recordTenantStandalone(eventId: string, entry: AuditRecordInput): Promise<void> {
    if (entry.isBreakGlass && !entry.reason?.trim()) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Break-glass actions require a non-empty audit reason',
      });
    }

    try {
      await this.prisma.withTenant(eventId, async (tx) => {
        await tx.auditLog.create({
          data: this.buildCreateInput(eventId, entry),
        });
      });
    } catch (error) {
      this.logger.error(
        `Failed to write tenant audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  async listTenantAuditLogs(
    eventId: string,
    query: ListTenantAuditLogsQuery,
  ): Promise<PaginatedAuditLogs> {
    const where = this.buildWhereClause(query, eventId);
    const skip = (query.page - 1) * query.limit;

    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.auditLog.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                fullName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
        }),
        tx.auditLog.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapRow(row)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async listPlatformAuditLogs(query: ListPlatformAuditLogsQuery): Promise<PaginatedAuditLogs> {
    const where = this.buildWhereClause(query);

    if (query.eventId) {
      where.eventId = query.eventId;
    } else if (query.scope === 'platform') {
      where.eventId = null;
    } else if (query.scope === 'tenant') {
      where.eventId = { not: null };
    }

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await Promise.all([
      this.prisma.platform.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              fullName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      this.prisma.platform.auditLog.count({ where }),
    ]);

    return {
      items: rows.map((row) => this.mapRow(row)),
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  private buildCreateInput(
    eventId: string | null,
    entry: AuditRecordInput,
  ): Prisma.AuditLogUncheckedCreateInput {
    const sanitizedOld = entry.oldValue ? this.sanitizePayload(entry.oldValue) : undefined;
    const baseNew = entry.newValue ? this.sanitizePayload(entry.newValue) : undefined;
    const enrichedNew = entry.isBreakGlass ? { ...(baseNew ?? {}), break_glass: true } : baseNew;

    return {
      eventId,
      userId: entry.actorUserId ?? null,
      action: entry.action,
      targetTable: entry.targetTable,
      targetId: entry.targetId ?? null,
      oldValue: sanitizedOld
        ? ({ schema_version: 1, ...sanitizedOld } as Prisma.InputJsonValue)
        : undefined,
      newValue: enrichedNew
        ? ({ schema_version: 1, ...enrichedNew } as Prisma.InputJsonValue)
        : undefined,
      reason: entry.reason?.trim() || null,
      disputeNote: entry.disputeNote?.trim() || null,
      ipAddress: normalizeIpAddress(entry.metadata?.ipAddress),
      userAgent: entry.metadata?.userAgent?.slice(0, 512) ?? null,
    };
  }

  private buildWhereClause(
    query: Pick<
      ListTenantAuditLogsQuery,
      'action' | 'targetTable' | 'targetId' | 'userId' | 'from' | 'to'
    >,
    forcedEventId?: string,
  ): Prisma.AuditLogWhereInput {
    const where: Prisma.AuditLogWhereInput = {};
    if (forcedEventId) {
      where.eventId = forcedEventId;
    }
    if (query.action) {
      where.action = query.action;
    }
    if (query.targetTable) {
      where.targetTable = query.targetTable;
    }
    if (query.targetId) {
      where.targetId = query.targetId;
    }
    if (query.userId) {
      where.userId = query.userId;
    }
    if (query.from || query.to) {
      where.createdAt = {
        ...(query.from ? { gte: query.from } : {}),
        ...(query.to ? { lte: query.to } : {}),
      };
    }
    return where;
  }

  private sanitizePayload(value: Record<string, unknown>): Record<string, unknown> {
    const clean: Record<string, unknown> = {};
    for (const [key, raw] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = '[REDACTED]';
      } else if (
        raw !== null &&
        typeof raw === 'object' &&
        !Array.isArray(raw) &&
        !(raw instanceof Date)
      ) {
        clean[key] = this.sanitizePayload(raw as Record<string, unknown>);
      } else if (Array.isArray(raw)) {
        clean[key] = raw.map((item) =>
          item !== null &&
          typeof item === 'object' &&
          !Array.isArray(item) &&
          !(item instanceof Date)
            ? this.sanitizePayload(item as Record<string, unknown>)
            : item,
        );
      } else {
        clean[key] = raw;
      }
    }
    return clean;
  }

  private mapRow(row: {
    id: string;
    eventId: string | null;
    userId: string | null;
    action: string;
    targetTable: string;
    targetId: string | null;
    oldValue: Prisma.JsonValue | null;
    newValue: Prisma.JsonValue | null;
    reason: string | null;
    disputeNote: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: Date;
    user?: { id: string; username: string; fullName: string } | null;
  }): AuditLogItem {
    return {
      id: row.id,
      eventId: row.eventId,
      userId: row.userId,
      actor: row.user
        ? {
            id: row.user.id,
            username: row.user.username,
            fullName: row.user.fullName,
          }
        : null,
      action: row.action,
      targetTable: row.targetTable,
      targetId: row.targetId,
      oldValue: row.oldValue,
      newValue: row.newValue,
      reason: row.reason,
      disputeNote: row.disputeNote,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
