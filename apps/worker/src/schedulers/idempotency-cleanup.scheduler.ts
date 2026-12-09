import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

/**
 * Idempotency Keys Cleanup Scheduler (RULE-04, SRS 06 §6.4)
 * Purges expired `idempotency_keys` (TTL 24h) periodically so the table stays bounded.
 */
@Injectable()
export class IdempotencyCleanupScheduler {
  private readonly logger = new Logger(IdempotencyCleanupScheduler.name);

  constructor(private readonly prisma: WorkerPrismaService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredKeys(): Promise<number> {
    const now = new Date();
    try {
      const result = await this.prisma.platform.idempotencyKey.deleteMany({
        where: {
          expiresAt: {
            lt: now,
          },
        },
      });
      if (result.count > 0) {
        this.logger.log(`Purged ${result.count} expired idempotency_keys`);
      } else {
        this.logger.verbose('No expired idempotency_keys found');
      }
      return result.count;
    } catch (error) {
      this.logger.error(`Failed to purge expired idempotency_keys: ${(error as Error).message}`);
      return 0;
    }
  }
}
