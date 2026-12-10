import { messagingApi } from '@line/bot-sdk';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationChannel, NotificationStatus } from '@versport/database';
import { formatThaiDateTime, QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import webpush from 'web-push';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

export interface NotificationJobData {
  eventId: string;
  notificationLogId: string;
}

const DELIVERY_TIMEOUT_MS = 5000;

/**
 * Notification Processor (SRS-IF-INT-01, SRS-IF-INT-02, SRS-ERR-09, DEC-TECH-004).
 *
 * Dispatches Transactional Outbox items via:
 * - Web Push (`web-push` VAPID, 5s timeout)
 * - LINE Messaging API (`@line/bot-sdk` ONLY — NEVER LINE Notify, 5s timeout)
 *
 * Automatically deactivates expired subscriptions (`410 Gone` / `404`) and updates `notification_logs`.
 */
@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);
  private readonly vapidConfigured: boolean;
  private readonly lineClient: messagingApi.MessagingApiClient | null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: WorkerPrismaService,
  ) {
    super();

    const vapidSubject = this.configService.get<string>('VAPID_SUBJECT');
    const vapidPublic = this.configService.get<string>('VAPID_PUBLIC_KEY');
    const vapidPrivate = this.configService.get<string>('VAPID_PRIVATE_KEY');

    if (vapidSubject && vapidPublic && vapidPrivate) {
      webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
      this.vapidConfigured = true;
    } else {
      this.vapidConfigured = false;
    }

    const lineChannelAccessToken = this.configService.get<string>('LINE_CHANNEL_ACCESS_TOKEN');
    this.lineClient = lineChannelAccessToken
      ? new messagingApi.MessagingApiClient({ channelAccessToken: lineChannelAccessToken })
      : null;
  }

  async process(job: Job<NotificationJobData>): Promise<void> {
    const { eventId, notificationLogId } = job.data;

    const log = await this.prisma.withTenant(eventId, (tx) =>
      tx.notificationLog.findFirst({
        where: { id: notificationLogId, eventId },
        include: {
          subscription: true,
          event: { select: { name: true, slug: true } },
          match: {
            select: {
              id: true,
              stage: true,
              startAt: true,
              division: { select: { name: true, sport: { select: { name: true } } } },
            },
          },
        },
      }),
    );

    if (!log) {
      this.logger.warn(`notification_log ${notificationLogId} not found; skipping`);
      return;
    }

    if (log.status === NotificationStatus.sent) {
      return;
    }

    if (!log.subscription.isActive) {
      await this.markFailed(eventId, notificationLogId, 'Subscription is inactive');
      return;
    }

    const message = this.buildMessage(log.eventType, log.event.name, log.match);

    try {
      if (log.subscription.channel === NotificationChannel.web_push) {
        await this.deliverWebPush(log.subscription, message);
      } else {
        await this.deliverLineMessagingApi(log.subscription.lineUserId, message);
      }

      await this.prisma.withTenant(eventId, (tx) =>
        tx.notificationLog.update({
          where: { id: notificationLogId },
          data: {
            status: NotificationStatus.sent,
            sentAt: new Date(),
            providerError: null,
          },
        }),
      );
    } catch (error) {
      const statusCode = this.extractHttpStatus(error);
      const errMessage = error instanceof Error ? error.message : String(error);

      // SRS-ERR-09: Permanently deactivate expired push endpoints on 410 Gone / 404 Not Found
      if (statusCode === 410 || statusCode === 404) {
        await this.prisma.withTenant(eventId, async (tx) => {
          await tx.pushSubscription.update({
            where: { id: log.subscription.id },
            data: { isActive: false, lastErrorAt: new Date() },
          });
          await tx.notificationLog.update({
            where: { id: notificationLogId },
            data: {
              status: NotificationStatus.failed,
              providerError: `HTTP ${statusCode}: subscription deactivated (${errMessage})`,
            },
          });
        });
        this.logger.warn(
          `Deactivated expired subscription ${log.subscription.id} after HTTP ${statusCode}`,
        );
        return;
      }

      const maxAttempts = job.opts.attempts ?? 3;
      const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;

      await this.prisma.withTenant(eventId, (tx) =>
        tx.notificationLog.update({
          where: { id: notificationLogId },
          data: {
            status: isFinalAttempt ? NotificationStatus.failed : NotificationStatus.queued,
            providerError: errMessage.slice(0, 1000),
          },
        }),
      );

      // Rethrow so BullMQ retries with exponential backoff up to maxAttempts
      throw error;
    }
  }

  private async deliverWebPush(
    subscription: {
      webPushEndpoint: string | null;
      p256dh: string | null;
      auth: string | null;
    },
    message: { title: string; body: string },
  ): Promise<void> {
    if (!this.vapidConfigured) {
      throw new Error('Web Push VAPID credentials are not configured');
    }
    if (!subscription.webPushEndpoint || !subscription.p256dh || !subscription.auth) {
      throw new Error('Incomplete Web Push subscription keys');
    }

    await webpush.sendNotification(
      {
        endpoint: subscription.webPushEndpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify(message),
      { timeout: DELIVERY_TIMEOUT_MS },
    );
  }

  private async deliverLineMessagingApi(
    lineUserId: string | null,
    message: { title: string; body: string },
  ): Promise<void> {
    if (!this.lineClient) {
      throw new Error('LINE Messaging API channel access token is not configured');
    }
    if (!lineUserId) {
      throw new Error('Missing lineUserId on LINE OA subscription');
    }

    await this.withTimeout(
      this.lineClient.pushMessage({
        to: lineUserId,
        messages: [
          {
            type: 'text',
            text: `${message.title}\n${message.body}`,
          },
        ],
      }),
      DELIVERY_TIMEOUT_MS,
      'LINE Messaging API request timed out after 5s',
    );
  }

  private buildMessage(
    eventType: string,
    eventName: string,
    match: {
      stage: string | null;
      startAt: Date | null;
      division: { name: string; sport: { name: string } };
    } | null,
  ): { title: string; body: string } {
    const matchDesc = match
      ? `${match.division.sport.name} - ${match.division.name}${match.stage ? ` (${match.stage})` : ''}`
      : eventName;
    const timeLabel = match?.startAt ? ` เวลา ${formatThaiDateTime(match.startAt)}` : '';

    switch (eventType) {
      case 'match_reminder_15m':
        return {
          title: `[${eventName}] ใกล้ถึงเวลาแข่งขันใน 15 นาที`,
          body: `${matchDesc}${timeLabel}`,
        };
      case 'match_postponed':
        return {
          title: `[${eventName}] แจ้งเลื่อน/ปรับเวลาแข่งขัน`,
          body: `${matchDesc}${timeLabel}`,
        };
      case 'result_official':
        return {
          title: `[${eventName}] ประกาศผลการแข่งขันอย่างเป็นทางการ`,
          body: matchDesc,
        };
      case 'dispute_resolved':
        return {
          title: `[${eventName}] แจ้งผลการพิจารณาคำร้องประท้วง`,
          body: matchDesc,
        };
      default:
        return {
          title: `[${eventName}] แจ้งเตือนการแข่งขัน`,
          body: matchDesc,
        };
    }
  }

  private async markFailed(eventId: string, logId: string, reason: string): Promise<void> {
    await this.prisma.withTenant(eventId, (tx) =>
      tx.notificationLog.update({
        where: { id: logId },
        data: { status: NotificationStatus.failed, providerError: reason },
      }),
    );
  }

  private extractHttpStatus(error: unknown): number | null {
    if (error && typeof error === 'object') {
      const candidate =
        (error as { statusCode?: unknown }).statusCode ??
        (error as { status?: unknown }).status ??
        (error as { response?: { status?: unknown } }).response?.status;
      if (typeof candidate === 'number') {
        return candidate;
      }
    }
    return null;
  }

  private withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(message)), timeoutMs);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        },
      );
    });
  }
}
