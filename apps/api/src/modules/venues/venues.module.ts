import { Module } from '@nestjs/common';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PublicVenuesController } from './controllers/public-venues.controller';
import { TenantVenuesController } from './controllers/tenant-venues.controller';
import { VenuesService } from './services/venues.service';

/**
 * Domain Module: Venues (FR-05.1, SRS-IF-INT-03)
 * Scope: Venue management, map coordinates/images, 256-bit Base64URL `qr_code_token`,
 *        and public zero-login Venue QR landing data.
 */
@Module({
  imports: [TenantContextModule],
  controllers: [TenantVenuesController, PublicVenuesController],
  providers: [VenuesService],
  exports: [VenuesService],
})
export class VenuesModule {}
