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
      let totalPurged = 0;

      // 1. Purge platform-scoped (eventId = null) expired idempotency keys
      const platformResult = await this.prisma.platform.idempotencyKey.deleteMany({
        where: {
          eventId: null,
          expiresAt: { lt: now },
        },
      });
      totalPurged += platformResult.count;

      // 2. Purge tenant-scoped expired idempotency keys under PostgreSQL FORCE RLS
      if (
        typeof this.prisma.withTenant === 'function' &&
        typeof this.prisma.platform.event?.findMany === 'function'
      ) {
        const events = await this.prisma.platform.event.findMany({
          select: { id: true },
        });
        for (const ev of events) {
          const tenantRes = await this.prisma.withTenant(ev.id, (tx) =>
            tx.idempotencyKey.deleteMany({
              where: {
                eventId: ev.id,
                expiresAt: { lt: now },
              },
            }),
          );
          totalPurged += tenantRes.count;
        }
      }

      if (totalPurged > 0) {
        this.logger.log(`Purged ${totalPurged} expired idempotency_keys`);
      } else {
        this.logger.verbose('No expired idempotency_keys found');
      }
      return totalPurged;
    } catch (error) {
      this.logger.error(`Failed to purge expired idempotency_keys: ${(error as Error).message}`);
      return 0;
    }
  }
}
