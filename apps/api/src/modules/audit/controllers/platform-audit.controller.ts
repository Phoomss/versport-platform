import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { RequireSuperAdmin } from '../../../common/decorators';
import { SuperAdminGuard } from '../../../common/guards';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import {
  type ListPlatformAuditLogsQuery,
  listPlatformAuditLogsQuerySchema,
} from '../dto/audit.schemas';
import type { PaginatedAuditLogs } from '../interfaces/audit.interfaces';
import { AuditService } from '../services/audit.service';

/**
 * Platform-Scoped Append-Only Audit Log Query Controller
 * (`/api/v1/admin/audit-logs` — FR-11.1, PERM-AUD-01, DEC-SEC-002).
 */
@ApiTags('Platform Audit Logs')
@ApiBearerAuth()
@RequireSuperAdmin()
@UseGuards(SuperAdminGuard)
@Controller('admin/audit-logs')
export class PlatformAuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({
    summary: 'List platform-wide append-only audit logs including Break-Glass trail (PERM-AUD-01)',
  })
  @ApiQuery({ name: 'scope', required: false, enum: ['all', 'platform', 'tenant'] })
  @ApiQuery({ name: 'eventId', required: false, type: String })
  @ApiQuery({ name: 'action', required: false, type: String })
  @ApiQuery({ name: 'targetTable', required: false, type: String })
  @ApiQuery({ name: 'targetId', required: false, type: String })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: String })
  @ApiQuery({ name: 'to', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Paginated platform audit logs returned' })
  @ApiResponse({ status: 403, description: 'Forbidden — Super Admin required' })
  async listPlatformAuditLogs(
    @Query(new ZodValidationPipe(listPlatformAuditLogsQuerySchema))
    query: ListPlatformAuditLogsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedAuditLogs> {
    applyNoStoreHeaders(response);
    return this.auditService.listPlatformAuditLogs(query);
  }
}
