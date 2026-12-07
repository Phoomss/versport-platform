import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

/**
 * Transactional Outbox Poller (DEC-TECH-004)
 * Enqueues pending `notification_logs` entries into BullMQ if not yet dispatched.
 */
@Injectable()
export class OutboxPollerScheduler {
  private readonly logger = new Logger(OutboxPollerScheduler.name);

  @Cron(CronExpression.EVERY_30_SECONDS)
  async pollOutbox(): Promise<void> {
    this.logger.verbose('Polling notification_logs outbox...');
    // TODO (Phase 2): Query queued notification_logs and enqueue to QUEUE_NAMES.NOTIFICATIONS
  }
}
