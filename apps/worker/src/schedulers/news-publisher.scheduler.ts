import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NewsStatus } from '@versport/database';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

/**
 * Scheduled News Publisher (FR-02.1, AC-FR-04).
 * Promotes `news` rows with `status = 'scheduled'` whose `published_at <= NOW()`
 * (and `deleted_at IS NULL`) to `published` every minute across active/archived events.
 */
@Injectable()
export class NewsPublisherScheduler {
  private readonly logger = new Logger(NewsPublisherScheduler.name);

  constructor(private readonly prisma: WorkerPrismaService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async publishDueNews(): Promise<number> {
    const now = new Date();
    let totalPublished = 0;

    try {
      const events = await this.prisma.platform.event.findMany({
        where: { status: 'active' },
        select: { id: true },
      });

      for (const ev of events) {
        const result = await this.prisma.withTenant(ev.id, (tx) =>
          tx.news.updateMany({
            where: {
              eventId: ev.id,
              status: NewsStatus.scheduled,
              deletedAt: null,
              publishedAt: { lte: now },
            },
            data: {
              status: NewsStatus.published,
            },
          }),
        );
        totalPublished += result.count;
      }

      if (totalPublished > 0) {
        this.logger.log(`Auto-published ${totalPublished} scheduled news article(s)`);
      }
      return totalPublished;
    } catch (error) {
      this.logger.error(`Failed to auto-publish scheduled news: ${(error as Error).message}`);
      return totalPublished;
    }
  }
}
