import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventStatus } from '@versport/database';
import { createHash } from 'node:crypto';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

const PDPA_RETENTION_DAYS = 365;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * PDPA 365-Day Post-Event Anonymizer (DEC-BIZ-014, NFR-10, SRS-DATA-05).
 *
 * Runs daily at 02:00 AM to anonymize athlete PII for `archived` events closed >= 365 days ago:
 * - Replaces `fullName` with anonymized label
 * - Irreversibly hashes/masks `studentCode`
 * - Deletes private ID photo from Object Storage and clears `photoUrl = NULL`
 * - Revokes `eIdQrToken` and stamps `anonymizedAt = NOW()`
 * - Strictly preserves `entries`, `placements`, and Olympic Medal Tally totals untouched!
 */
@Injectable()
export class PdpaAnonymizerScheduler implements OnModuleDestroy {
  private readonly logger = new Logger(PdpaAnonymizerScheduler.name);
  private readonly s3Client: S3Client;
  private readonly privateBucket: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: WorkerPrismaService,
  ) {
    const endpoint = this.configService.get<string>('S3_ENDPOINT');
    const region = this.configService.get<string>('S3_REGION', 'auto');
    const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('S3_SECRET_ACCESS_KEY');
    const forcePathStyle =
      String(this.configService.get<string>('S3_FORCE_PATH_STYLE', 'true')).toLowerCase() ===
      'true';

    this.privateBucket = this.configService.get<string>('S3_BUCKET_PRIVATE', 'versport-private');
    this.s3Client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle,
      credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
    });
  }

  onModuleDestroy(): void {
    this.s3Client.destroy();
  }

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async anonymizeExpiredAthletes(): Promise<{
    eventsProcessed: number;
    athletesAnonymized: number;
  }> {
    const cutoffDate = new Date(Date.now() - PDPA_RETENTION_DAYS * MS_PER_DAY);

    const eligibleEvents = await this.prisma.platform.event.findMany({
      where: {
        status: EventStatus.archived,
        OR: [
          { endDate: { lte: cutoffDate } },
          { AND: [{ endDate: null }, { updatedAt: { lte: cutoffDate } }] },
        ],
      },
      select: { id: true, slug: true },
    });

    if (eligibleEvents.length === 0) {
      return { eventsProcessed: 0, athletesAnonymized: 0 };
    }

    let totalAnonymized = 0;

    for (const event of eligibleEvents) {
      const photosToDelete: string[] = [];

      const count = await this.prisma.withTenant(event.id, async (tx) => {
        const athletes = await tx.athlete.findMany({
          where: { eventId: event.id, anonymizedAt: null },
          select: { id: true, photoUrl: true },
        });

        if (athletes.length === 0) {
          return 0;
        }

        const now = new Date();
        for (const athlete of athletes) {
          if (athlete.photoUrl) {
            photosToDelete.push(athlete.photoUrl);
          }

          const maskedCode = `ANON-${createHash('sha256')
            .update(`${event.id}:${athlete.id}`)
            .digest('hex')
            .slice(0, 12)
            .toUpperCase()}`;

          await tx.athlete.update({
            where: { id: athlete.id },
            data: {
              fullName: 'Anonymized Athlete',
              studentCode: maskedCode,
              photoUrl: null,
              eIdQrToken: `revoked:pdpa:${athlete.id}`,
              anonymizedAt: now,
            },
          });
        }

        await tx.auditLog.create({
          data: {
            eventId: event.id,
            userId: null,
            action: 'PDPA_ATHLETES_ANONYMIZED',
            targetTable: 'athletes',
            targetId: null,
            newValue: {
              anonymizedCount: athletes.length,
              retentionDays: PDPA_RETENTION_DAYS,
            },
            reason: 'Automated PDPA 365-day post-event anonymization',
          },
        });

        return athletes.length;
      });

      // Best-effort deletion of private athlete ID photos from S3 after DB commit
      for (const photoKey of photosToDelete) {
        await this.s3Client
          .send(
            new DeleteObjectCommand({
              Bucket: this.privateBucket,
              Key: photoKey,
            }),
          )
          .catch((err: Error) => {
            this.logger.warn(
              `Failed to delete anonymized athlete photo ${photoKey}: ${err.message}`,
            );
          });
      }

      if (count > 0) {
        totalAnonymized += count;
        this.logger.log(
          `PDPA anonymized ${count} athlete(s) in archived event '${event.slug}' (medal tally preserved)`,
        );
      }
    }

    return {
      eventsProcessed: eligibleEvents.length,
      athletesAnonymized: totalAnonymized,
    };
  }
}
