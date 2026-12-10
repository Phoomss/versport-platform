import {
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventStatus, NewsStatus, type News, type Prisma } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES, sanitizeRichHtml } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import { RealtimePublisherService } from '../../realtime/services/realtime-publisher.service';
import type {
  CreateNewsInput,
  ListAdminNewsQuery,
  ListPublicNewsQuery,
  UpdateNewsInput,
} from '../dto/news.schemas';
import type { NewsItem, PaginatedNews } from '../interfaces/news.interfaces';

export const NEWS_AUDIT_ACTIONS = {
  NEWS_CREATED: 'NEWS_CREATED',
  NEWS_UPDATED: 'NEWS_UPDATED',
  NEWS_COVER_UPLOADED: 'NEWS_COVER_UPLOADED',
  NEWS_SOFT_DELETED: 'NEWS_SOFT_DELETED',
} as const;

/**
 * News CMS Domain Service (FR-02.1, FR-02.3, NFR-03, DEC-DB-003).
 *
 * Enforces:
 * - Server-side XSS HTML sanitization on every create/update (`sanitizeRichHtml`)
 * - Soft Delete (`deletedAt`) instead of hard delete
 * - Zero leakage of `draft`, `scheduled`, `archived`, or deleted posts on Public endpoints
 */
@Injectable()
export class NewsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    @Optional() private readonly realtimePublisher?: RealtimePublisherService,
  ) {}

  async listAdminNews(eventId: string, query: ListAdminNewsQuery): Promise<PaginatedNews> {
    const where: Prisma.NewsWhereInput = {
      eventId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.category ? { category: query.category } : {}),
      ...(query.isPinned !== undefined ? { isPinned: query.isPinned } : {}),
      ...(query.isTicker !== undefined ? { isTicker: query.isTicker } : {}),
    };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { slug: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.news.findMany({
          where,
          include: {
            author: { select: { id: true, username: true, fullName: true } },
          },
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          skip,
          take: query.limit,
        }),
        tx.news.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapNews(row, row.author)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getAdminNewsById(eventId: string, newsId: string): Promise<NewsItem> {
    const row = await this.prisma.withTenant(eventId, (tx) =>
      tx.news.findFirst({
        where: { id: newsId, eventId, deletedAt: null },
        include: { author: { select: { id: true, username: true, fullName: true } } },
      }),
    );

    if (!row) {
      throw new NotFoundException({
        code: 'NEWS_NOT_FOUND',
        message: 'News article not found in this event',
      });
    }

    return this.mapNews(row, row.author);
  }

  async createNews(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateNewsInput,
    metadata?: RequestMetadata,
  ): Promise<NewsItem> {
    const sanitizedContent = sanitizeRichHtml(input.content);
    const publishedAt =
      input.status === NewsStatus.published
        ? (input.publishedAt ?? new Date())
        : (input.publishedAt ?? null);

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const dupSlug = await tx.news.findFirst({
        where: { eventId, slug: input.slug, deletedAt: null },
        select: { id: true },
      });
      if (dupSlug) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: `News slug '${input.slug}' already exists in this event`,
        });
      }

      const row = await tx.news.create({
        data: {
          eventId,
          authorId: actor.id,
          title: input.title,
          slug: input.slug,
          category: input.category,
          content: sanitizedContent,
          coverImage: input.coverImage ?? null,
          isPinned: input.isPinned,
          isTicker: input.isTicker,
          tickerExpiresAt: input.tickerExpiresAt ?? null,
          status: input.status,
          publishedAt,
        },
        include: { author: { select: { id: true, username: true, fullName: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: NEWS_AUDIT_ACTIONS.NEWS_CREATED,
        actorUserId: actor.id,
        targetTable: 'news',
        targetId: row.id,
        newValue: {
          title: row.title,
          slug: row.slug,
          category: row.category,
          status: row.status,
          isPinned: row.isPinned,
          isTicker: row.isTicker,
        },
        metadata,
      });

      return row;
    });

    const mapped = this.mapNews(created, created.author);
    if (mapped.isTicker && mapped.status === NewsStatus.published) {
      this.realtimePublisher?.emitTickerUpdated({
        eventId,
        newsId: mapped.id,
        action: 'published',
        title: mapped.title,
        tickerExpiresAt: mapped.tickerExpiresAt,
        emittedAt: new Date().toISOString(),
      });
    }
    return mapped;
  }

  async updateNews(
    eventId: string,
    newsId: string,
    actor: AuthenticatedUser,
    input: UpdateNewsInput,
    metadata?: RequestMetadata,
  ): Promise<NewsItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.news.findFirst({
        where: { id: newsId, eventId, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found in this event',
        });
      }

      if (input.slug && input.slug !== existing.slug) {
        const dup = await tx.news.findFirst({
          where: { eventId, slug: input.slug, deletedAt: null, id: { not: newsId } },
          select: { id: true },
        });
        if (dup) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `News slug '${input.slug}' already exists in this event`,
          });
        }
      }

      const nextStatus = input.status ?? existing.status;
      let nextPublishedAt =
        input.publishedAt !== undefined ? input.publishedAt : existing.publishedAt;

      if (nextStatus === NewsStatus.scheduled && !nextPublishedAt) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: '`publishedAt` is required when news status is `scheduled`',
          details: [{ field: 'publishedAt', message: 'Required for scheduled publishing' }],
        });
      }
      if (nextStatus === NewsStatus.published && !nextPublishedAt) {
        nextPublishedAt = new Date();
      }

      const row = await tx.news.update({
        where: { id: newsId },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.content !== undefined ? { content: sanitizeRichHtml(input.content) } : {}),
          ...(input.coverImage !== undefined ? { coverImage: input.coverImage } : {}),
          ...(input.isPinned !== undefined ? { isPinned: input.isPinned } : {}),
          ...(input.isTicker !== undefined ? { isTicker: input.isTicker } : {}),
          ...(input.tickerExpiresAt !== undefined
            ? { tickerExpiresAt: input.tickerExpiresAt }
            : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(nextPublishedAt !== existing.publishedAt ? { publishedAt: nextPublishedAt } : {}),
        },
        include: { author: { select: { id: true, username: true, fullName: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: NEWS_AUDIT_ACTIONS.NEWS_UPDATED,
        actorUserId: actor.id,
        targetTable: 'news',
        targetId: newsId,
        oldValue: {
          title: existing.title,
          status: existing.status,
          isPinned: existing.isPinned,
          isTicker: existing.isTicker,
        },
        newValue: {
          title: row.title,
          status: row.status,
          isPinned: row.isPinned,
          isTicker: row.isTicker,
        },
        metadata,
      });

      return { row, wasTicker: existing.isTicker };
    });

    const mapped = this.mapNews(updated.row, updated.row.author);
    if (mapped.isTicker || updated.wasTicker) {
      this.realtimePublisher?.emitTickerUpdated({
        eventId,
        newsId: mapped.id,
        action: mapped.isTicker && mapped.status === NewsStatus.published ? 'updated' : 'removed',
        title: mapped.title,
        tickerExpiresAt: mapped.tickerExpiresAt,
        emittedAt: new Date().toISOString(),
      });
    }
    return mapped;
  }

  async uploadNewsCover(
    eventId: string,
    newsId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<NewsItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'News cover image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.getAdminNewsById(eventId, newsId);

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: 'news/covers',
        eventId,
      },
      async (uploaded) => {
        const coverImage = uploaded.publicUrl ?? uploaded.key;

        const row = await this.prisma.withTenant(eventId, async (tx) => {
          const updated = await tx.news.update({
            where: { id: newsId },
            data: { coverImage },
            include: { author: { select: { id: true, username: true, fullName: true } } },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: NEWS_AUDIT_ACTIONS.NEWS_COVER_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'news',
            targetId: newsId,
            newValue: { key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return updated;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'news',
            targetId: newsId,
            targetColumn: 'cover_image',
            maxSizeKb: 300,
          });
        }

        return this.mapNews(row, row.author);
      },
    );
  }

  async softDeleteNews(
    eventId: string,
    newsId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ softDeleted: true; newsId: string }> {
    const wasTicker = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.news.findFirst({
        where: { id: newsId, eventId, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found in this event',
        });
      }

      await tx.news.update({
        where: { id: newsId },
        data: { deletedAt: new Date(), isPinned: false, isTicker: false },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: NEWS_AUDIT_ACTIONS.NEWS_SOFT_DELETED,
        actorUserId: actor.id,
        targetTable: 'news',
        targetId: newsId,
        oldValue: { title: existing.title, slug: existing.slug, status: existing.status },
        newValue: { softDeleted: true },
        metadata,
      });

      return existing.isTicker;
    });

    if (wasTicker) {
      this.realtimePublisher?.emitTickerUpdated({
        eventId,
        newsId,
        action: 'removed',
        emittedAt: new Date().toISOString(),
      });
    }

    return { softDeleted: true, newsId };
  }

  // ===========================================================================
  // Public Zero-Login News & Live Ticker (FR-02.3, AC-FR-06)
  // ===========================================================================

  async listPublicNews(slug: string, query: ListPublicNewsQuery): Promise<PaginatedNews> {
    const event = await this.resolvePublicEvent(slug);
    const where: Prisma.NewsWhereInput = {
      eventId: event.id,
      status: NewsStatus.published,
      deletedAt: null,
      ...(query.category ? { category: query.category } : {}),
    };

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(event.id, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.news.findMany({
          where,
          include: { author: { select: { id: true, username: true, fullName: true } } },
          orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
          skip,
          take: query.limit,
        }),
        tx.news.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapNews(row, row.author)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getPublicNewsBySlug(slug: string, newsSlug: string): Promise<NewsItem> {
    const event = await this.resolvePublicEvent(slug);
    const row = await this.prisma.withTenant(event.id, (tx) =>
      tx.news.findFirst({
        where: {
          eventId: event.id,
          slug: newsSlug.trim().toLowerCase(),
          status: NewsStatus.published,
          deletedAt: null,
        },
        include: { author: { select: { id: true, username: true, fullName: true } } },
      }),
    );

    if (!row) {
      throw new NotFoundException({
        code: 'NEWS_NOT_FOUND',
        message: 'Published news article not found',
      });
    }

    return this.mapNews(row, row.author);
  }

  async listPublicTickers(slug: string): Promise<NewsItem[]> {
    const event = await this.resolvePublicEvent(slug);
    const now = new Date();
    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.news.findMany({
        where: {
          eventId: event.id,
          status: NewsStatus.published,
          isTicker: true,
          deletedAt: null,
          OR: [{ tickerExpiresAt: null }, { tickerExpiresAt: { gt: now } }],
        },
        include: { author: { select: { id: true, username: true, fullName: true } } },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        take: 10,
      }),
    );

    return rows.map((row) => this.mapNews(row, row.author));
  }

  private async resolvePublicEvent(slug: string): Promise<{ id: string }> {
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

    return { id: event.id };
  }

  private mapNews(
    news: News,
    author?: { id: string; username: string; fullName: string } | null,
  ): NewsItem {
    return {
      id: news.id,
      eventId: news.eventId,
      authorId: news.authorId,
      author: author
        ? { id: author.id, username: author.username, fullName: author.fullName }
        : null,
      title: news.title,
      slug: news.slug,
      category: news.category,
      content: news.content,
      coverImage: news.coverImage,
      isPinned: news.isPinned,
      isTicker: news.isTicker,
      tickerExpiresAt: news.tickerExpiresAt ? news.tickerExpiresAt.toISOString() : null,
      status: news.status,
      publishedAt: news.publishedAt ? news.publishedAt.toISOString() : null,
      createdAt: news.createdAt.toISOString(),
      updatedAt: news.updatedAt.toISOString(),
    };
  }
}
