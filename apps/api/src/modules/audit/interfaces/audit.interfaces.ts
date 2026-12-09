import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import type { PaginatedResult } from '@versport/shared';

export interface AuditRecordInput {
  action: string;
  actorUserId?: string | null;
  targetTable: string;
  targetId?: string | null;
  oldValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  reason?: string | null;
  disputeNote?: string | null;
  isBreakGlass?: boolean;
  metadata?: RequestMetadata;
}

export interface AuditLogActorSummary {
  id: string;
  username: string;
  fullName: string;
}

export interface AuditLogItem {
  id: string;
  eventId: string | null;
  userId: string | null;
  actor: AuditLogActorSummary | null;
  action: string;
  targetTable: string;
  targetId: string | null;
  oldValue: unknown;
  newValue: unknown;
  reason: string | null;
  disputeNote: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export type PaginatedAuditLogs = PaginatedResult<AuditLogItem>;
