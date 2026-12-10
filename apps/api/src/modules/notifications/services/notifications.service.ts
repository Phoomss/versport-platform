import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  EventStatus,
  NotificationChannel,
  NotificationStatus,
  type PushSubscription,
  type TransactionClient,
} from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type { CreateSubscriptionInput, UnsubscribeInput } from '../dto/notifications.schemas';
import type { OutboxEnqueueParams, SubscriptionItem } from '../interfaces/notifications.interfaces';

/**
 * Notifications Subscription & Transactional Outbox Service
 * (FR-10.1, SRS-IF-INT-01/02, SRS-ERR-09, DEC-TECH-004).
 */
@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: TenantPrismaService) {}

  async subscribePublic(slug: string, input: CreateSubscriptionInput): Promise<SubscriptionItem> {
    const event = await this.resolvePublicEvent(slug);

    // Event-level feature flag check for LINE OA quota protection
    if (input.channel === NotificationChannel.line) {
      const theme = (event.themeConfig ?? {}) as Record<string, unknown>;
      if (theme.line_oa_enabled === false) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'LINE OA notifications are disabled for this event',
        });
      }
    }

    const saved = await this.prisma.withTenant(event.id, async (tx) => {
      if (input.teamId) {
        const team = await tx.team.findFirst({
          where: { id: input.teamId, eventId: event.id },
          select: { id: true },
        });
        if (!team) {
          throw new NotFoundException({
            code: 'TEAM_NOT_FOUND',
            message: 'Team not found in this event',
          });
        }
      }

      const existing = await tx.pushSubscription.findFirst({
        where: {
          eventId: event.id,
          channel: input.channel,
          ...(input.channel === NotificationChannel.web_push
            ? { webPushEndpoint: input.webPushEndpoint! }
            : { lineUserId: input.lineUserId! }),
        },
      });

      if (existing) {
        return tx.pushSubscription.update({
          where: { id: existing.id },
          data: {
            teamId: input.teamId ?? null,
            p256dh: input.p256dh ?? existing.p256dh,
            auth: input.auth ?? existing.auth,
            notificationTypes: input.notificationTypes,
            isActive: true,
            lastErrorAt: null,
          },
        });
      }

      return tx.pushSubscription.create({
        data: {
          eventId: event.id,
          teamId: input.teamId ?? null,
          channel: input.channel,
          endpointOrLineId:
            input.channel === NotificationChannel.web_push
              ? input.webPushEndpoint!
              : input.lineUserId!,
          webPushEndpoint:
            input.channel === NotificationChannel.web_push ? input.webPushEndpoint! : null,
          p256dh: input.p256dh ?? null,
          auth: input.auth ?? null,
          lineUserId: input.channel === NotificationChannel.line ? input.lineUserId! : null,
          notificationTypes: input.notificationTypes,
          isActive: true,
        },
      });
    });

    return this.mapSubscription(saved);
  }

  async unsubscribePublic(
    slug: string,
    input: UnsubscribeInput,
  ): Promise<{ unsubscribed: boolean; deactivatedCount: number }> {
    const event = await this.resolvePublicEvent(slug);

    const updated = await this.prisma.withTenant(event.id, (tx) =>
      tx.pushSubscription.updateMany({
        where: {
          eventId: event.id,
          isActive: true,
          ...(input.subscriptionId ? { id: input.subscriptionId } : {}),
          ...(input.webPushEndpoint ? { webPushEndpoint: input.webPushEndpoint } : {}),
          ...(input.lineUserId ? { lineUserId: input.lineUserId } : {}),
        },
        data: { isActive: false },
      }),
    );

    return { unsubscribed: updated.count > 0, deactivatedCount: updated.count };
  }

  /**
   * Transactional Outbox Writer (DEC-TECH-004, SRS-ERR-09).
   * Called INSIDE the owning domain service's ACID PostgreSQL transaction so outbox rows
   * commit atomically with match/dispute mutations and never dispatch phantom alerts on rollback.
   */
  async enqueueOutboxInTx(tx: TransactionClient, params: OutboxEnqueueParams): Promise<number> {
    const teamFilter =
      params.teamIds.length > 0
        ? { OR: [{ teamId: null }, { teamId: { in: params.teamIds } }] }
        : { teamId: null };

    const subscriptions = await tx.pushSubscription.findMany({
      where: {
        eventId: params.eventId,
        isActive: true,
        ...teamFilter,
      },
      select: { id: true, notificationTypes: true },
    });

    const eligible = subscriptions.filter((sub) => {
      const types = Array.isArray(sub.notificationTypes) ? (sub.notificationTypes as string[]) : [];
      return types.includes(params.eventType);
    });

    if (eligible.length === 0) {
      return 0;
    }

    const rows = eligible.map((sub) => ({
      eventId: params.eventId,
      subscriptionId: sub.id,
      matchId: params.matchId ?? null,
      eventType: params.eventType,
      dedupKey: `${params.eventType}:${params.dedupScopeKey}:${sub.id}`.slice(0, 255),
      status: NotificationStatus.queued,
    }));

    if (typeof tx.notificationLog?.createMany === 'function') {
      const res = await tx.notificationLog.createMany({
        data: rows,
        skipDuplicates: true,
      });
      return res.count;
    }

    let inserted = 0;
    for (const row of rows) {
      const exists = await tx.notificationLog.findFirst({
        where: { dedupKey: row.dedupKey },
        select: { id: true },
      });
      if (!exists) {
        await tx.notificationLog.create({ data: row });
        inserted += 1;
      }
    }
    return inserted;
  }

  private async resolvePublicEvent(slug: string): Promise<{ id: string; themeConfig: unknown }> {
    const event = await this.prisma.platform.event.findUnique({
      where: { slug: slug.trim().toLowerCase() },
      select: { id: true, isPublic: true, status: true, themeConfig: true },
    });

    if (!event || !event.isPublic || event.status !== EventStatus.active) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Active public event not found',
      });
    }

    return { id: event.id, themeConfig: event.themeConfig };
  }

  private mapSubscription(row: PushSubscription): SubscriptionItem {
    return {
      id: row.id,
      eventId: row.eventId,
      teamId: row.teamId,
      channel: row.channel,
      notificationTypes: Array.isArray(row.notificationTypes)
        ? (row.notificationTypes as string[])
        : [],
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
