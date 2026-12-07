import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';

/**
 * Notification Processor (SRS-IF-INT-01, SRS-IF-INT-02, SRS-ERR-09, DEC-TECH-004)
 * Dispatches Transactional Outbox items via LINE Messaging API (@line/bot-sdk)
 * and Web Push (web-push VAPID). Timeout 5s, Retry 3x, handles 410 Gone automatically.
 */
@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing notification job ${job.id} (${job.name})`);
    // TODO (Phase 2): Implement LINE Messaging API & Web Push delivery + notification_logs update
  }
}
