import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventStatus, MatchStatus, NotificationStatus } from '@versport/database';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

/**
 * 15-Minute Pre-Match Reminder Outbox Scheduler (FR-10.1, DEC-TECH-004).
 * Scans scheduled matches starting between NOW()+14m and NOW()+16m and writes deduplicated
 * `notification_logs` outbox rows (`dedupKey: match_reminder_15m:{matchId}:{subId}`).
 */
@Injectable()
export class MatchReminderScheduler {
  private readonly logger = new Logger(MatchReminderScheduler.name);

  constructor(private readonly prisma: WorkerPrismaService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async enqueueUpcomingMatchReminders(): Promise<number> {
    const now = Date.now();
    const windowStart = new Date(now + 14 * 60_000);
    const windowEnd = new Date(now + 16 * 60_000);

    let upcomingMatches: Array<{
      id: string;
      eventId: string;
      matchEntries: Array<{ entry: { teamId: string } }>;
    }> = [];

    if (typeof this.prisma.platform.event?.findMany === 'function') {
      const activeEvents = await this.prisma.platform.event.findMany({
        where: { status: EventStatus.active },
        select: { id: true },
      });
      for (const ev of activeEvents) {
        const rows = await this.prisma.withTenant(ev.id, (tx) =>
          tx.match.findMany({
            where: {
              eventId: ev.id,
              status: MatchStatus.scheduled,
              isBye: false,
              startAt: { gte: windowStart, lte: windowEnd },
            },
            select: {
              id: true,
              eventId: true,
              matchEntries: {
                select: { entry: { select: { teamId: true } } },
              },
            },
          }),
        );
        upcomingMatches.push(...rows);
      }
    } else {
      upcomingMatches = await this.prisma.platform.match.findMany({
        where: {
          status: MatchStatus.scheduled,
          isBye: false,
          startAt: { gte: windowStart, lte: windowEnd },
          event: { status: EventStatus.active },
        },
        select: {
          id: true,
          eventId: true,
          matchEntries: {
            select: { entry: { select: { teamId: true } } },
          },
        },
      });
    }

    if (upcomingMatches.length === 0) {
      return 0;
    }

    let createdTotal = 0;

    for (const match of upcomingMatches) {
      const teamIds = match.matchEntries.map((me) => me.entry.teamId);

      const inserted = await this.prisma.withTenant(match.eventId, async (tx) => {
        const subs = await tx.pushSubscription.findMany({
          where: {
            eventId: match.eventId,
            isActive: true,
            OR: [{ teamId: null }, ...(teamIds.length > 0 ? [{ teamId: { in: teamIds } }] : [])],
          },
          select: { id: true, notificationTypes: true },
        });

        const eligible = subs.filter(
          (s) =>
            Array.isArray(s.notificationTypes) &&
            (s.notificationTypes as string[]).includes('match_reminder_15m'),
        );
        if (eligible.length === 0) return 0;

        const result = await tx.notificationLog.createMany({
          data: eligible.map((sub) => ({
            eventId: match.eventId,
            subscriptionId: sub.id,
            matchId: match.id,
            eventType: 'match_reminder_15m',
            dedupKey: `match_reminder_15m:${match.id}:${sub.id}`,
            status: NotificationStatus.queued,
          })),
          skipDuplicates: true,
        });
        return result.count;
      });

      createdTotal += inserted;
    }

    if (createdTotal > 0) {
      this.logger.log(`Queued ${createdTotal} pre-match 15m reminder outbox notifications`);
    }

    return createdTotal;
  }
}
