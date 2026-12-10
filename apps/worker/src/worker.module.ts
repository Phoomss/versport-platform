import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { QUEUE_NAMES } from '@versport/shared';
import { WorkerPrismaService } from './infrastructure/worker-prisma.service';
import { CertificateProcessor } from './processors/certificate.processor';
import { EmailProcessor } from './processors/email.processor';
import { ExportProcessor } from './processors/export.processor';
import { MediaProcessor } from './processors/media.processor';
import { NotificationProcessor } from './processors/notification.processor';
import { IdempotencyCleanupScheduler } from './schedulers/idempotency-cleanup.scheduler';
import { MatchReminderScheduler } from './schedulers/match-reminder.scheduler';
import { NewsPublisherScheduler } from './schedulers/news-publisher.scheduler';
import { OutboxPollerScheduler } from './schedulers/outbox-poller.scheduler';
import { PdpaAnonymizerScheduler } from './schedulers/pdpa-anonymizer.scheduler';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('REDIS_URL');
        if (redisUrl) {
          return {
            connection: {
              url: redisUrl,
            },
          };
        }
        return {
          connection: {
            host: config.get<string>('REDIS_HOST', 'localhost'),
            port: Number(config.get<string>('REDIS_PORT', '6379')),
            password: config.get<string>('REDIS_PASSWORD') || undefined,
          },
        };
      },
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
    WorkerPrismaService,
    NotificationProcessor,
    CertificateProcessor,
    MediaProcessor,
    ExportProcessor,
    EmailProcessor,
    OutboxPollerScheduler,
    MatchReminderScheduler,
    PdpaAnonymizerScheduler,
    IdempotencyCleanupScheduler,
    NewsPublisherScheduler,
  ],
})
export class WorkerModule {}
