import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { QUEUE_NAMES } from '@versport/shared';
import { CertificateProcessor } from './processors/certificate.processor';
import { EmailProcessor } from './processors/email.processor';
import { ExportProcessor } from './processors/export.processor';
import { MediaProcessor } from './processors/media.processor';
import { NotificationProcessor } from './processors/notification.processor';
import { IdempotencyCleanupScheduler } from './schedulers/idempotency-cleanup.scheduler';
import { OutboxPollerScheduler } from './schedulers/outbox-poller.scheduler';
import { PdpaAnonymizerScheduler } from './schedulers/pdpa-anonymizer.scheduler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get<string>('REDIS_PASSWORD') || undefined,
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.NOTIFICATIONS },
      { name: QUEUE_NAMES.CERTIFICATES },
      { name: QUEUE_NAMES.MEDIA },
      { name: QUEUE_NAMES.EXPORTS },
      { name: QUEUE_NAMES.EMAILS },
    ),
  ],
  providers: [
    NotificationProcessor,
    CertificateProcessor,
    MediaProcessor,
    ExportProcessor,
    EmailProcessor,
    OutboxPollerScheduler,
    PdpaAnonymizerScheduler,
    IdempotencyCleanupScheduler,
  ],
})
export class WorkerModule {}
