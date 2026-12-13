import { Global, Module } from '@nestjs/common';
import { LineWebhookController } from './controllers/line-webhook.controller';
import { PublicSubscriptionsController } from './controllers/public-subscriptions.controller';
import { NotificationsService } from './services/notifications.service';

/**
 * Domain Module: Notifications & Transactional Outbox (FR-10.1, SRS-IF-INT-01/02, DEC-TECH-004)
 * Global module so domain services can atomically write `notification_logs` outbox rows
 * inside their PostgreSQL ACID transactions without circular imports.
 */
@Global()
@Module({
  controllers: [PublicSubscriptionsController, LineWebhookController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
