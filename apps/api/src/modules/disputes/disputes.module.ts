import { Module } from '@nestjs/common';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { MatchDisputesController } from './controllers/match-disputes.controller';
import { TenantDisputesController } from './controllers/tenant-disputes.controller';
import { DisputesService } from './services/disputes.service';

/**
 * Domain Module: Disputes (FR-11.2, FR-15.3, BR-008, DEC-BIZ-011, PERM-DSP-01/02)
 * Scope: Match result disputes within 30-minute window after `verified`,
 *        private evidence attachments (`dispute_attachments`), Event Admin review & ruling.
 */
@Module({
  imports: [TenantContextModule],
  controllers: [MatchDisputesController, TenantDisputesController],
  providers: [DisputesService],
  exports: [DisputesService],
})
export class DisputesModule {}
