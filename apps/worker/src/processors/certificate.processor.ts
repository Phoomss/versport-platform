import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';

/**
 * E-Certificate PDF Processor (SRS-IF-SW-04, FR-08.4, Guardrail #1)
 * Uses pdf-lib + @pdf-lib/fontkit with embedded Thai fonts (Sarabun/Prompt) — NO Puppeteer!
 */
@Processor(QUEUE_NAMES.CERTIFICATES)
export class CertificateProcessor extends WorkerHost {
  private readonly logger = new Logger(CertificateProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing certificate job ${job.id} (${job.name})`);
    // TODO (Phase 2): Render Thai E-Certificate PDF + Verify QR and upload to S3/R2/MinIO
  }
}
