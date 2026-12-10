import { Module } from '@nestjs/common';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PublicPlacementsController } from './controllers/public-placements.controller';
import { PublicVerifyCertificateController } from './controllers/public-verify-certificate.controller';
import { TenantCertificatesController } from './controllers/tenant-certificates.controller';
import { TenantExportsController } from './controllers/tenant-exports.controller';
import { TenantPlacementsController } from './controllers/tenant-placements.controller';
import { CertificatesService } from './services/certificates.service';
import { ExportsService } from './services/exports.service';
import { PlacementsService } from './services/placements.service';

/**
 * Domain Module: Placements & Certificates (FR-08.3, FR-08.4, FR-12.2, FR-15.4, RULE-02)
 * Phase 1 Scope: Official division placements (single/shared 3rd place) & dynamic Olympic
 *                medal tally with Redis cache + invalidation (never stores duplicate totals on teams).
 * Phase 3 Scope: E-Certificate PDF pipeline, revocation, `/verify/:verify_code` PDPA whitelist,
 *                and Official XLSX/PDF Export jobs.
 */
@Module({
  imports: [TenantContextModule, SportsDivisionsModule],
  controllers: [
    TenantPlacementsController,
    PublicPlacementsController,
    TenantCertificatesController,
    PublicVerifyCertificateController,
    TenantExportsController,
  ],
  providers: [PlacementsService, CertificatesService, ExportsService],
  exports: [PlacementsService, CertificatesService, ExportsService],
})
export class PlacementsCertificatesModule {}
