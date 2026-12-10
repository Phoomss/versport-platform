import { Injectable, NotFoundException } from '@nestjs/common';
import { generateUuidV7, MatchStatus, ResultStatus } from '@versport/database';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import type { CreateExportInput } from '../dto/exports.schemas';
import type { ExportJobRecord, ExportJobResponse } from '../interfaces/exports.interfaces';

export const EXPORT_AUDIT_ACTIONS = {
  OFFICIAL_EXPORT_REQUESTED: 'OFFICIAL_EXPORT_REQUESTED',
} as const;

export const EXPORT_JOB_REDIS_KEY = (eventId: string, jobId: string) =>
  `versport:export:${eventId}:${jobId}`;

const EXPORT_JOB_TTL_SECONDS = 24 * 60 * 60;
const EXPORT_DOWNLOAD_TTL_SECONDS = 300;

/**
 * Official Event Export Service (FR-12.2, PERM-PLC-01, SRS-IF-SW-04, DEC-BIZ-011).
 *
 * Queues XLSX (exceljs) or PDF (pdf-lib) official report generation in `apps/worker`,
 * automatically flagging `isDraft: true` whenever any non-cancelled match in scope is not yet official.
 */
@Injectable()
export class ExportsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    private readonly sportsDivisionsService: SportsDivisionsService,
  ) {}

  async requestExport(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateExportInput,
    metadata?: RequestMetadata,
  ): Promise<ExportJobResponse> {
    if (input.sportId) {
      await this.sportsDivisionsService.getSportById(eventId, input.sportId);
    }

    const nonOfficialCount = await this.prisma.withTenant(eventId, (tx) =>
      tx.match.count({
        where: {
          eventId,
          status: { not: MatchStatus.cancelled },
          resultStatus: { not: ResultStatus.official },
          ...(input.sportId ? { division: { sportId: input.sportId } } : {}),
        },
      }),
    );

    const jobId = generateUuidV7();
    const isDraft = nonOfficialCount > 0;
    const record: ExportJobRecord = {
      jobId,
      eventId,
      format: input.format,
      sportId: input.sportId ?? null,
      status: 'queued',
      isDraft,
      fileKey: null,
      requestedByUserId: actor.id,
      createdAt: new Date().toISOString(),
      completedAt: null,
      error: null,
    };

    await this.redis.set(
      EXPORT_JOB_REDIS_KEY(eventId, jobId),
      JSON.stringify(record),
      EXPORT_JOB_TTL_SECONDS,
    );

    await this.prisma.withTenant(eventId, (tx) =>
      this.auditService.recordTenantTx(tx, eventId, {
        action: EXPORT_AUDIT_ACTIONS.OFFICIAL_EXPORT_REQUESTED,
        actorUserId: actor.id,
        targetTable: 'events',
        targetId: eventId,
        newValue: {
          jobId,
          format: input.format,
          sportId: input.sportId ?? null,
          isDraft,
        },
        metadata,
      }),
    );

    await this.queueProducer.enqueueExport({
      exportJobId: jobId,
      eventId,
      requestedByUserId: actor.id,
      format: input.format,
      sportId: input.sportId,
      isDraft,
    });

    return { ...record, downloadUrl: null };
  }

  async getExportStatus(eventId: string, jobId: string): Promise<ExportJobResponse> {
    const raw = await this.redis.get(EXPORT_JOB_REDIS_KEY(eventId, jobId));
    if (!raw) {
      throw new NotFoundException({
        code: 'EXPORT_JOB_NOT_FOUND',
        message: 'Export job not found or expired',
      });
    }

    const record = JSON.parse(raw) as ExportJobRecord;
    let downloadUrl: string | null = null;
    if (record.status === 'completed' && record.fileKey) {
      downloadUrl = await this.storageService.getPresignedDownloadUrl(
        record.fileKey,
        'private',
        EXPORT_DOWNLOAD_TTL_SECONDS,
      );
    }

    return {
      ...record,
      downloadUrl,
      ...(downloadUrl ? { expiresInSeconds: EXPORT_DOWNLOAD_TTL_SECONDS } : {}),
    };
  }
}
