import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationStatus } from '@versport/database';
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
    const pending = await this.prisma.platform.notificationLog.findMany({
      where: { status: NotificationStatus.queued },
      select: { id: true, eventId: true },
      orderBy: { createdAt: 'asc' },
      take: OUTBOX_BATCH_SIZE,
    });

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
