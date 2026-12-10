import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  AllowSuperAdmin,
  CurrentEvent,
  EventRoles,
} from '../../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../../tenant-context/guards/event-slug.guard';
import type {
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  certificateUuidParamSchema,
  type ListCertificatesQuery,
  listCertificatesQuerySchema,
  type RevokeCertificateInput,
  RevokeCertificateSwaggerDto,
  revokeCertificateSchema,
} from '../dto/certificates.schemas';
import type {
  CertificateDownloadResponse,
  CertificateItem,
  IssueCertificatesResult,
  PaginatedCertificates,
} from '../interfaces/certificates.interfaces';
import { CertificatesService } from '../services/certificates.service';

@ApiTags('E-Certificates')
@ApiBearerAuth()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug')
export class TenantCertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Post('divisions/:divisionId/certificates/issue')
  @HttpCode(HttpStatus.CREATED)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiOperation({
    summary:
      'Issue E-Certificates for all official placements in a division and enqueue Zero-Chromium PDF generation (FR-08.4)',
  })
  @ApiResponse({ status: 201, description: 'Certificates created and queued for PDF rendering' })
  @ApiResponse({ status: 409, description: 'Division not official or active dispute exists' })
  @ApiResponse({ status: 422, description: 'Placed entry missing active entry_athletes' })
  async issueDivisionCertificates(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('divisionId', new ZodValidationPipe(certificateUuidParamSchema)) divisionId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IssueCertificatesResult> {
    applyNoStoreHeaders(response);
    return this.certificatesService.issueDivisionCertificates(
      event.id,
      divisionId,
      actor,
      extractRequestMetadata(request),
    );
  }

  @Get('certificates')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'List E-Certificates (Team Manager sees own team only; Event Admin sees entire event)',
  })
  async listCertificates(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Query(new ZodValidationPipe(listCertificatesQuerySchema)) query: ListCertificatesQuery,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedCertificates> {
    applyNoStoreHeaders(response);
    return this.certificatesService.listCertificates(
      event.id,
      actor,
      request.eventMemberships ?? [],
      query,
    );
  }

  @Get('certificates/:certificateId/download')
  @EventRoles(EVENT_ROLES.EVENT_ADMIN, EVENT_ROLES.TEAM_MANAGER)
  @AllowSuperAdmin()
  @ApiOperation({
    summary: 'Get short-lived private Presigned URL to download E-Certificate PDF (PERM-CRT-01)',
  })
  @ApiResponse({ status: 200, description: 'Presigned download URL returned' })
  @ApiResponse({ status: 409, description: 'PDF is still being generated' })
  @ApiResponse({ status: 410, description: 'Certificate has been revoked' })
  async downloadCertificate(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('certificateId', new ZodValidationPipe(certificateUuidParamSchema))
    certificateId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CertificateDownloadResponse> {
    applyNoStoreHeaders(response);
    return this.certificatesService.getCertificateDownloadUrl(
      event.id,
      certificateId,
      actor,
      request.eventMemberships ?? [],
    );
  }

  @Post('certificates/:certificateId/revoke')
  @HttpCode(HttpStatus.OK)
  @EventRoles(EVENT_ROLES.EVENT_ADMIN)
  @AllowSuperAdmin()
  @ApiBody({ type: RevokeCertificateSwaggerDto })
  @ApiOperation({ summary: 'Revoke an active E-Certificate with mandatory audit reason (FR-15.4)' })
  async revokeCertificate(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('certificateId', new ZodValidationPipe(certificateUuidParamSchema))
    certificateId: string,
    @Body(new ZodValidationPipe(revokeCertificateSchema)) body: RevokeCertificateInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CertificateItem> {
    applyNoStoreHeaders(response);
    return this.certificatesService.revokeCertificate(
      event.id,
      certificateId,
      actor,
      body.reason,
      extractRequestMetadata(request),
    );
  }
}
