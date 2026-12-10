import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { RequireSuperAdmin } from '../../../common/decorators';
import { SuperAdminGuard } from '../../../common/guards';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import {
  type PlatformReportExportInput,
  PlatformReportExportSwaggerDto,
  platformReportExportSchema,
  type PlatformReportQuery,
  platformReportQuerySchema,
} from '../dto/platform-reports.schemas';
import type { PlatformOverviewReport } from '../interfaces/platform-reports.interfaces';
import { PlatformReportsService } from '../services/platform-reports.service';

@ApiTags('Platform Reports (Super Admin)')
@ApiBearerAuth()
@RequireSuperAdmin()
@UseGuards(SuperAdminGuard)
@Controller('admin/reports')
export class PlatformReportsController {
  constructor(private readonly reportsService: PlatformReportsService) {}

  @Get('overview')
  @ApiOperation({
    summary:
      'Cross-institution platform overview analytics (Super Admin only, zero PII, FR-16.1, PERM-PLT-01)',
  })
  @ApiResponse({ status: 200, description: 'Aggregated platform report returned' })
  @ApiResponse({ status: 403, description: 'Super Admin role required' })
  async getOverview(
    @Query(new ZodValidationPipe(platformReportQuerySchema)) query: PlatformReportQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlatformOverviewReport> {
    applyNoStoreHeaders(response);
    return this.reportsService.getOverviewReport(query);
  }

  @Post('export')
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: PlatformReportExportSwaggerDto })
  @ApiOperation({
    summary: 'Export cross-institution platform report as CSV or JSON (Super Admin only, zero PII)',
  })
  async exportOverview(
    @Body(new ZodValidationPipe(platformReportExportSchema)) body: PlatformReportExportInput,
    @Res() response: Response,
  ): Promise<void> {
    applyNoStoreHeaders(response);
    const report = await this.reportsService.getOverviewReport({
      year: body.year,
      status: body.status,
    });

    if (body.format === 'csv') {
      const csv = this.reportsService.formatReportAsCsv(report);
      response.setHeader('Content-Type', 'text/csv; charset=utf-8');
      response.setHeader(
        'Content-Disposition',
        `attachment; filename="versport-platform-report-${new Date().toISOString().slice(0, 10)}.csv"`,
      );
      response.send(csv);
      return;
    }

    response.json(report);
  }
}
