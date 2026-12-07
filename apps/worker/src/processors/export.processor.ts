import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';

/**
 * Official Export Processor (SRS-IF-SW-04, FR-12.2)
 * Generates Official XLSX reports via exceljs with Thai Buddhist Era dates (DEC-BIZ-018).
 */
@Processor(QUEUE_NAMES.EXPORTS)
export class ExportProcessor extends WorkerHost {
  private readonly logger = new Logger(ExportProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.debug(`Processing export job ${job.id} (${job.name})`);
    // TODO (Phase 2): Generate XLSX workbook with exceljs and upload to Object Storage
  }
}
