import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Request, Response } from 'express';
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
import type { ResolvedEventContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  type CreateExportInput,
  CreateExportSwaggerDto,
  createExportSchema,
  exportJobIdParamSchema,
} from '../dto/exports.schemas';
import type { ExportJobResponse } from '../interfaces/exports.interfaces';
import { ExportsService } from '../services/exports.service';

@ApiTags('Official Exports')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/exports')
export class TenantExportsController {
  constructor(private readonly exportsService: ExportsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiBody({ type: CreateExportSwaggerDto })
  @ApiOperation({
    summary:
      'Request asynchronous Official Event Export (XLSX / PDF) with DRAFT watermark detection (FR-12.2)',
  })
  @ApiResponse({ status: 202, description: 'Export job queued' })
  async requestExport(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createExportSchema)) body: CreateExportInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ExportJobResponse> {
    applyNoStoreHeaders(response);
    return this.exportsService.requestExport(
      event.id,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get(':jobId')
  @ApiOperation({
    summary: 'Check Official Export job status and retrieve short-lived private Presigned URL',
  })
  async getExportStatus(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('jobId', new ZodValidationPipe(exportJobIdParamSchema)) jobId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ExportJobResponse> {
    applyNoStoreHeaders(response);
    return this.exportsService.getExportStatus(event.id, jobId);
  }
}
