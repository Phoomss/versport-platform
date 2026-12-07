import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';

/**
 * Media Image Processor (SRS-IF-SW-03)
 * Compresses uploaded images (<= 2MB source) to WebP <= 300KB via sharp.
 */
@Processor(QUEUE_NAMES.MEDIA)
export class MediaProcessor extends WorkerHost {
  private readonly logger = new Logger(MediaProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing media job ${job.id} (${job.name})`);
    // TODO (Phase 1): Resize/compress to WebP <= 300KB using sharp and upload to Object Storage
  }
}
