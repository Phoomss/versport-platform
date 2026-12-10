import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ERROR_CODES } from '@versport/shared';
import type { TenantAuthenticatedRequest } from '../interfaces/tenant-context.interfaces';
import { TenantContextService } from '../services/tenant-context.service';

/**
 * Layer 2 Security Guard (Part A): Event Slug Resolution & Body Tenant Tampering Prevention
 * (SRS v1.1.0 §8.3, RULE-01, SRS-IF-API-01, DEC-DB-001 Option A).
 *
 * Resolves `:slug -> event_id` on the server and rejects any client-supplied `eventId` / `event_id`
 * in the request body so callers can never override tenant scope.
 */
@Injectable()
export class EventSlugGuard implements CanActivate {
  constructor(private readonly tenantContextService: TenantContextService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const rawSlug = request.params?.slug;
    const slug = typeof rawSlug === 'string' ? rawSlug.trim() : '';

    if (!slug) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event context could not be resolved',
      });
    }

    const body = request.body as Record<string, unknown> | undefined;
    if (
      body &&
      typeof body === 'object' &&
      !Array.isArray(body) &&
      ('eventId' in body || 'event_id' in body)
    ) {
      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message:
          'Tenant event_id must be resolved from the route slug and cannot be supplied in the request body',
      });
    }

    const event = await this.tenantContextService.resolveEventBySlug(slug);
    if (!event) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event not found',
      });
    }

    request.event = event;
    return true;
  }
}
