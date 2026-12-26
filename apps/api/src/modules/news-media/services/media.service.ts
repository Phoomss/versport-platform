import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventStatus, type MediaAsset, type Prisma } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import type { ListMediaQuery, ListTenantMediaQuery, UploadMediaInput } from '../dto/media.schemas';
import type { MediaAssetItem, PaginatedMediaAssets } from '../interfaces/media.interfaces';

export const MEDIA_AUDIT_ACTIONS = {
  MEDIA_ASSET_UPLOADED: 'MEDIA_ASSET_UPLOADED',
  MEDIA_ASSET_CATEGORY_UPDATED: 'MEDIA_ASSET_CATEGORY_UPDATED',
  MEDIA_ASSET_SOFT_DELETED: 'MEDIA_ASSET_SOFT_DELETED',
} as const;

/**
 * Event & Match Media Gallery Service (FR-02.2, PERM-CMS-01, SRS-IF-SW-03, DEC-DB-003).
 *
 * Enforces:
 * - Magic Bytes image validation & public storage rollback on DB failure
 * - Tenant-safe validation of optional `matchId` / `newsId` references
 * - Async WebP <= 300KB compression via BullMQ `MediaProcessor`
 * - Soft Delete (`deletedAt`) for auditability
 */
@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
  ) {}

  listTenantMedia(eventId: string, query: ListTenantMediaQuery): Promise<PaginatedMediaAssets> {
    return this.listMedia(eventId, query, true);
  }

  async listCategories(eventId: string): Promise<string[]> {
    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.mediaAsset.groupBy({
        by: ['category'],
        where: { eventId, deletedAt: null, category: { not: null } },
        orderBy: { category: 'asc' },
      }),
    );
    return rows.flatMap(({ category }) => (category === null ? [] : [category]));
  }

  private async listMedia(
    eventId: string,
    query: ListTenantMediaQuery,
    includeCategory: boolean,
  ): Promise<PaginatedMediaAssets> {
    const where: Prisma.MediaAssetWhereInput = {
      eventId,
      deletedAt: null,
      ...(query.matchId ? { matchId: query.matchId } : {}),
      ...(query.newsId ? { newsId: query.newsId } : {}),
      ...(query.uncategorized
        ? { category: null }
        : query.category
          ? { category: query.category }
          : {}),
    };

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.mediaAsset.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip,
          take: query.limit,
        }),
        tx.mediaAsset.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapMedia(row, includeCategory)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async listPublicMedia(slug: string, query: ListMediaQuery): Promise<PaginatedMediaAssets> {
    const event = await this.prisma.platform.event.findUnique({
      where: { slug: slug.trim().toLowerCase() },
      select: { id: true, isPublic: true, status: true },
    });

    if (
      !event ||
      !event.isPublic ||
      (event.status !== EventStatus.active && event.status !== EventStatus.archived)
    ) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Public event not found',
      });
    }

    return this.listMedia(event.id, query, false);
  }

  async uploadMediaAsset(
    eventId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    input: UploadMediaInput,
    metadata?: RequestMetadata,
  ): Promise<MediaAssetItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Media image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    // Validate optional cross-entity references within tenant before uploading to S3
    if (input.matchId || input.newsId) {
      await this.prisma.withTenant(eventId, async (tx) => {
        if (input.matchId) {
          const match = await tx.match.findFirst({
            where: { id: input.matchId, eventId },
            select: { id: true },
          });
          if (!match) {
            throw new NotFoundException({
              code: 'MATCH_NOT_FOUND',
              message: 'Referenced match not found in this event',
            });
          }
        }
        if (input.newsId) {
          const news = await tx.news.findFirst({
            where: { id: input.newsId, eventId, deletedAt: null },
            select: { id: true },
          });
          if (!news) {
            throw new NotFoundException({
              code: 'NEWS_NOT_FOUND',
              message: 'Referenced news article not found in this event',
            });
          }
        }
      });
    }

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: 'gallery',
        eventId,
      },
      async (uploaded) => {
        const fileUrl = uploaded.publicUrl ?? uploaded.key;

        const created = await this.prisma.withTenant(eventId, async (tx) => {
          const row = await tx.mediaAsset.create({
            data: {
              eventId,
              matchId: input.matchId ?? null,
              newsId: input.newsId ?? null,
              fileUrl,
              caption: input.caption ?? null,
              category: input.category ?? null,
              mimeType: uploaded.mimeType,
              fileSizeBytes: uploaded.sizeBytes,
              uploadedBy: actor.id,
            },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: MEDIA_AUDIT_ACTIONS.MEDIA_ASSET_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'media_assets',
            targetId: row.id,
            newValue: {
              key: uploaded.key,
              matchId: row.matchId,
              newsId: row.newsId,
              category: row.category,
              mimeType: uploaded.mimeType,
            },
            metadata,
          });

          return row;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'media_assets',
            targetId: created.id,
            targetColumn: 'file_url',
            maxSizeKb: 300,
          });
        }

        return this.mapMedia(created);
      },
    );
  }

  async updateCategory(
    eventId: string,
    mediaId: string,
    category: string | null,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<MediaAssetItem> {
    return this.prisma.withTenant(eventId, async (tx) => {
      const where = { id: mediaId, eventId, deletedAt: null };
      const existing = await tx.mediaAsset.findFirst({ where });
      if (!existing) {
        throw new NotFoundException({
          code: 'MEDIA_NOT_FOUND',
          message: 'Media asset not found in this event',
        });
      }

      if (existing.category === category) return this.mapMedia(existing);

      const result = await tx.mediaAsset.updateMany({
        where: { ...where, category: existing.category },
        data: { category },
      });
      if (result.count === 0) {
        throw new ConflictException({
          code: 'MEDIA_CHANGED',
          message: 'ภาพถูกแก้ไขหรือลบแล้ว กรุณาอัปเดตคลังสื่อก่อนลองอีกครั้ง',
        });
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: MEDIA_AUDIT_ACTIONS.MEDIA_ASSET_CATEGORY_UPDATED,
        actorUserId: actor.id,
        targetTable: 'media_assets',
        targetId: mediaId,
        oldValue: { category: existing.category },
        newValue: { category },
        metadata,
      });

      return this.mapMedia(await tx.mediaAsset.findFirstOrThrow({ where }));
    });
  }

  async softDeleteMedia(
    eventId: string,
    mediaId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ softDeleted: true; mediaId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.mediaAsset.findFirst({
        where: { id: mediaId, eventId, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'MEDIA_NOT_FOUND',
          message: 'Media asset not found in this event',
        });
      }

      await tx.mediaAsset.update({
        where: { id: mediaId },
        data: { deletedAt: new Date() },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: MEDIA_AUDIT_ACTIONS.MEDIA_ASSET_SOFT_DELETED,
        actorUserId: actor.id,
        targetTable: 'media_assets',
        targetId: mediaId,
        oldValue: { fileUrl: existing.fileUrl, matchId: existing.matchId },
        newValue: { softDeleted: true },
        metadata,
      });
    });

    return { softDeleted: true, mediaId };
  }

  private mapMedia(row: MediaAsset, includeCategory = true): MediaAssetItem {
    return {
      id: row.id,
      eventId: row.eventId,
      matchId: row.matchId,
      newsId: row.newsId,
      fileUrl: row.fileUrl,
      caption: row.caption,
      ...(includeCategory ? { category: row.category } : {}),
      mimeType: row.mimeType,
      fileSizeBytes: row.fileSizeBytes,
      uploadedBy: row.uploadedBy,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
