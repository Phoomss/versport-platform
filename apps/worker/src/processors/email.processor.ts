import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';

/**
 * Transactional Email Processor (SRS-IF-INT-04, DEC-SEC-001 Option A, FR-13.2)
 * Sends One-Time Activation & Password Reset links (TTL <= 24h) via nodemailer / Resend.
 */
@Processor(QUEUE_NAMES.EMAILS)
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing email job ${job.id} (${job.name})`);
    // TODO (Phase 1): Send transactional email via SMTP/Resend
  }
}
