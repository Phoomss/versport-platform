import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Response } from 'express';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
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
  type ListTenantAuditLogsQuery,
  listTenantAuditLogsQuerySchema,
} from '../dto/audit.schemas';
import type { PaginatedAuditLogs } from '../interfaces/audit.interfaces';
import { AuditService } from '../services/audit.service';

/**
 * Tenant-Scoped Append-Only Audit Log Query Controller
 * (`/api/v1/e/:slug/audit-logs` — FR-11.1, PERM-AUD-01).
 */
@ApiTags('Audit Logs')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/audit-logs')
export class TenantAuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List append-only audit logs scoped to this event (PERM-AUD-01)' })
  @ApiQuery({ name: 'action', required: false, type: String })
  @ApiQuery({ name: 'targetTable', required: false, type: String })
  @ApiQuery({ name: 'targetId', required: false, type: String })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: String })
  @ApiQuery({ name: 'to', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Paginated tenant audit logs returned' })
  @ApiResponse({ status: 403, description: 'Forbidden — Event Admin or Super Admin required' })
  async listTenantAuditLogs(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listTenantAuditLogsQuerySchema)) query: ListTenantAuditLogsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedAuditLogs> {
    applyNoStoreHeaders(response);
    return this.auditService.listTenantAuditLogs(event.id, query);
  }
}
