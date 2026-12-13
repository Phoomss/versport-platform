import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventStatus, NotificationStatus } from '@versport/database';
import { QUEUE_NAMES } from '@versport/shared';
import type { Queue } from 'bullmq';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

const OUTBOX_BATCH_SIZE = 100;

/**
 * Transactional Outbox Poller (DEC-TECH-004, SRS-ERR-09).
 * Enqueues pending `notification_logs` entries (`status = 'queued'`) into BullMQ using
 * deterministic job IDs (`notif-{id}`) so repeated polls never dispatch duplicate deliveries.
 */
@Injectable()
export class OutboxPollerScheduler {
  private readonly logger = new Logger(OutboxPollerScheduler.name);

  constructor(
    private readonly prisma: WorkerPrismaService,
    @InjectQueue(QUEUE_NAMES.NOTIFICATIONS) private readonly notificationsQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_30_SECONDS)
  async pollOutbox(): Promise<number> {
    let pending: Array<{ id: string; eventId: string }> = [];

    if (
      typeof this.prisma.withTenant === 'function' &&
      typeof this.prisma.platform.event?.findMany === 'function'
    ) {
      const events = await this.prisma.platform.event.findMany({
        where: { status: { in: [EventStatus.active, EventStatus.archived] } },
        select: { id: true },
      });
      for (const ev of events) {
        const remaining = OUTBOX_BATCH_SIZE - pending.length;
        if (remaining <= 0) break;
        const rows = await this.prisma.withTenant(ev.id, (tx) =>
          tx.notificationLog.findMany({
            where: { eventId: ev.id, status: NotificationStatus.queued },
            select: { id: true, eventId: true },
            orderBy: { createdAt: 'asc' },
            take: remaining,
          }),
        );
        pending.push(...rows);
      }
    } else {
      pending = await this.prisma.platform.notificationLog.findMany({
        where: { status: NotificationStatus.queued },
        select: { id: true, eventId: true },
        orderBy: { createdAt: 'asc' },
        take: OUTBOX_BATCH_SIZE,
      });
    }

    if (pending.length === 0) {
      return 0;
    }

    let enqueued = 0;
    for (const row of pending) {
      try {
        await this.notificationsQueue.add(
          'dispatch-notification',
          {
            eventId: row.eventId,
            notificationLogId: row.id,
          },
          {
            jobId: `notif-${row.id}`,
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 100,
            removeOnFail: 500,
          },
        );
        enqueued += 1;
      } catch (error) {
        this.logger.warn(
          `Failed to enqueue notification_log ${row.id}: ${(error as Error).message}`,
        );
      }
    }

    if (enqueued > 0) {
      this.logger.debug(`Outbox poller dispatched ${enqueued} queued notifications`);
    }

    return enqueued;
  }
}
