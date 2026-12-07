import { Module } from '@nestjs/common';

/**
 * Domain Module: Disputes (FR-08.*, PERM-DSP-01/02)
 * Scope: Result dispute submission within 30-minute window after `verified`,
 *        evidence attachments (`dispute_attachments`), Event Admin review & ruling.
 */
@Module({})
export class DisputesModule {}
