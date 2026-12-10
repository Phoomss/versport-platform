import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QUEUE_NAMES, type QueueName } from '@versport/shared';
import { type JobsOptions, Queue } from 'bullmq';
import type { ApiEnv } from '../../config/env.schema';

export interface EmailJobPayload {
  to: string;
  fullName: string;
  resetUrl?: string;
  activationUrl?: string;
  expiresInMinutes?: number;
  expiresInHours?: number;
}

export interface MediaCompressionJobPayload {
  eventId: string;
  sourceBucket: string;
  sourceKey: string;
  targetBucket: string;
  targetKey: string;
  targetTable: 'events' | 'teams' | 'news' | 'media_assets' | 'athletes' | 'venues' | 'sports';
  targetId: string;
  targetColumn: string;
  maxSizeKb?: number;
}

export interface CertificateJobPayload {
  eventId: string;
  certificateId: string;
  placementId: string;
  athleteId?: string | null;
}

export interface NotificationJobPayload {
  eventId: string;
  notificationLogId: string;
}

export interface ExportJobPayload {
  exportJobId?: string;
  eventId: string;
  requestedByUserId: string;
  format: 'xlsx' | 'pdf';
  sportId?: string;
  isDraft?: boolean;
}

const DEFAULT_JOB_OPTIONS: JobsOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 100,
  removeOnFail: 500,
};

/**
 * Global BullMQ Queue Producer Service (Guardrail #2, SRS-IF-SW-02, DEC-TECH-004).
 * Uses the single Redis 7+ instance to enqueue jobs for `apps/worker`.
 */
@Injectable()
export class QueueProducerService implements OnModuleDestroy {
  private readonly logger = new Logger(QueueProducerService.name);
  private readonly queues = new Map<QueueName, Queue>();
  private readonly nodeEnv: ApiEnv['NODE_ENV'];
  private readonly redisUrl: string;

  constructor(private readonly configService: ConfigService<ApiEnv, true>) {
    this.nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    this.redisUrl = this.configService.get('REDIS_URL', { infer: true });
  }

  async onModuleDestroy(): Promise<void> {
    const closePromises = Array.from(this.queues.values()).map((queue) =>
      queue.close().catch((err: Error) => {
        this.logger.warn(`Error closing BullMQ queue ${queue.name}: ${err.message}`);
      }),
    );
    await Promise.all(closePromises);
    this.queues.clear();
  }

  async enqueue<T extends object>(
    queueName: QueueName,
    jobName: string,
    payload: T,
    options?: JobsOptions,
  ): Promise<{ jobId: string | null; skipped: boolean }> {
    if (this.nodeEnv === 'test') {
      return { jobId: null, skipped: true };
    }

    const queue = this.getOrCreateQueue(queueName);
    const job = await queue.add(jobName, payload, {
      ...DEFAULT_JOB_OPTIONS,
      ...options,
    });
    return { jobId: job.id ?? null, skipped: false };
  }

  enqueueEmail(
    jobName: 'password-reset' | 'account-activation',
    payload: EmailJobPayload,
  ): Promise<{ jobId: string | null; skipped: boolean }> {
    return this.enqueue(QUEUE_NAMES.EMAILS, jobName, payload);
  }

  enqueueMediaCompression(
    payload: MediaCompressionJobPayload,
  ): Promise<{ jobId: string | null; skipped: boolean }> {
    return this.enqueue(QUEUE_NAMES.MEDIA, 'compress-webp', payload);
  }

  enqueueCertificateGeneration(
    payload: CertificateJobPayload,
  ): Promise<{ jobId: string | null; skipped: boolean }> {
    return this.enqueue(QUEUE_NAMES.CERTIFICATES, 'generate-certificate', payload, {
      jobId: `cert-${payload.certificateId}`,
    });
  }

  enqueueNotification(
    payload: NotificationJobPayload,
  ): Promise<{ jobId: string | null; skipped: boolean }> {
    return this.enqueue(QUEUE_NAMES.NOTIFICATIONS, 'dispatch-notification', payload, {
      jobId: `notif-${payload.notificationLogId}`,
    });
  }

  enqueueExport(payload: ExportJobPayload): Promise<{ jobId: string | null; skipped: boolean }> {
    return this.enqueue(QUEUE_NAMES.EXPORTS, `export-${payload.format}`, payload);
  }

  private getOrCreateQueue(queueName: QueueName): Queue {
    let queue = this.queues.get(queueName);
    if (!queue) {
      queue = new Queue(queueName, {
        connection: { url: this.redisUrl },
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      });
      this.queues.set(queueName, queue);
    }
    return queue;
  }
}
