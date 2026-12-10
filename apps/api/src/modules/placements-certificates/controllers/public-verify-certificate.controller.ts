import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from '../../../common/decorators';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import type { PublicCertificateVerification } from '../interfaces/certificates.interfaces';
import { CertificatesService } from '../services/certificates.service';

/**
 * Zero-Login Public E-Certificate Verification Endpoint (PERM-CRT-02, NFR-10, DEC-BIZ-014).
 *
 * Excluded from `/api/v1` global prefix in `main.ts` -> serves `GET /verify/:verify_code`.
 * Rate-limited strictly to deter brute-force enumeration and returns PDPA Whitelist only.
 */
@ApiTags('Public Certificate Verification')
@Public()
@Throttle({ default: { limit: 20, ttl: 60_000 } })
@Controller('verify')
export class PublicVerifyCertificateController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Get(':verify_code')
  @ApiOperation({
    summary:
      'Verify authenticity of an E-Certificate (VALID / REVOKED) returning strictly PDPA-whitelisted fields',
  })
  @ApiResponse({ status: 200, description: 'Certificate verification result' })
  @ApiResponse({ status: 404, description: 'Certificate not found' })
  async verifyCertificate(
    @Param('verify_code') verifyCode: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicCertificateVerification> {
    applyNoStoreHeaders(response);
    return this.certificatesService.verifyPublicCertificate(verifyCode);
  }
}
