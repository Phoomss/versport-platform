import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@versport/database';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type { AuthAuditAction } from '../constants/auth.constants';
import type { AuthRequestMetadata } from '../interfaces/auth.interfaces';

export interface AuthAuditEntry {
  action: AuthAuditAction;
  userId?: string | null;
  targetTable?: string;
  targetId?: string | null;
  reason?: string | null;
  metadata?: AuthRequestMetadata;
  details?: Record<string, unknown>;
}

/**
 * Platform-Scoped Auth Audit Logger (FR-11.1, SRS-DATA-05, AC-NFR-11).
 * Writes append-only rows to `audit_logs` with `eventId = null` (platform scope under dual-scope RLS)
 * and never logs credentials, raw tokens, or TOTP secrets.
 */
@Injectable()
export class AuthAuditService {
  private readonly logger = new Logger(AuthAuditService.name);

  constructor(private readonly prisma: TenantPrismaService) {}

  async log(entry: AuthAuditEntry): Promise<void> {
    try {
      const ipAddress = this.normalizeIp(entry.metadata?.ipAddress);
      const userAgent = entry.metadata?.userAgent?.slice(0, 512) ?? null;

      await this.prisma.platform.auditLog.create({
        data: {
          eventId: null,
          userId: entry.userId ?? null,
          action: entry.action,
          targetTable: entry.targetTable ?? 'users',
          targetId: entry.targetId ?? entry.userId ?? null,
          newValue: entry.details
            ? ({ schema_version: 1, ...entry.details } as Prisma.InputJsonValue)
            : undefined,
          reason: entry.reason ?? null,
          ipAddress,
          userAgent,
        },
      });
    } catch (error) {
      // Audit log failures should be observed loudly without exposing internals to callers
      this.logger.error(
        `Failed to write auth audit log (${entry.action}): ${(error as Error).message}`,
      );
    }
  }

  private normalizeIp(rawIp?: string): string | null {
    if (!rawIp) return null;
    const candidate = rawIp.split(',')[0]?.trim() ?? '';
    if (!candidate) return null;
    // Strip IPv6-mapped IPv4 prefix (`::ffff:127.0.0.1` -> `127.0.0.1`) for clean PostgreSQL INET
    const normalized = candidate.startsWith('::ffff:') ? candidate.slice(7) : candidate;
    // Basic IPv4 / IPv6 sanity check so PostgreSQL INET column never rejects malformed headers
    if (/^[0-9a-fA-F:.]{2,45}$/.test(normalized)) {
      return normalized;
    }
    return null;
  }
}
