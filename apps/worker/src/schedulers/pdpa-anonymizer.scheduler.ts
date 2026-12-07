import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

/**
 * PDPA 365-Day Post-Event Anonymizer (DEC-BIZ-014, NFR-10, SRS-DATA-05)
 * Anonymizes athlete PII 365 days after event closure without affecting medal tallies.
 */
@Injectable()
export class PdpaAnonymizerScheduler {
  private readonly logger = new Logger(PdpaAnonymizerScheduler.name);

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async anonymizeExpiredAthletes(): Promise<void> {
    this.logger.log('Running daily PDPA 365-day anonymization check...');
    // TODO (Phase 2): Anonymize athletes whose event closed >= 365 days ago
  }
}
