import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERROR_CODES, type EventRole } from '@versport/shared';
import {
  ALLOW_SUPER_ADMIN_KEY,
  EVENT_ROLES_KEY,
} from '../decorators/tenant-context.decorators';
import type { TenantAuthenticatedRequest } from '../interfaces/tenant-context.interfaces';
import { TenantContextService } from '../services/tenant-context.service';

/**
 * Layer 3 Security Guard: Event Membership & Role Verification
 * (SRS v1.1.0 §8.3, AC-SEC-02, DEC-SEC-001, DEC-SEC-002).
 *
 * Loads live active `event_memberships` for `(req.event.id, req.user.id)` under PostgreSQL RLS
 * and immediately denies access when a membership is missing or deactivated (`is_active = false`).
 */
@Injectable()
export class EventRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tenantContextService: TenantContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const user = request.user;
    const event = request.event;

    if (!user) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Authentication required',
      });
    }

    if (!event) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event context is missing',
      });
    }

    const memberships = await this.tenantContextService.getActiveMemberships(event.id, user.id);
    request.eventMemberships = memberships;

    const requiredRoles =
      this.reflector.getAllAndOverride<EventRole[]>(EVENT_ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    const allowSuperAdmin = this.reflector.getAllAndOverride<boolean>(ALLOW_SUPER_ADMIN_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (allowSuperAdmin && user.isSuperAdmin) {
      return true;
    }

    if (requiredRoles.length === 0) {
      if (memberships.length > 0) {
        return true;
      }
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Active event membership is required',
      });
    }

    const hasMatchingRole = memberships.some(
      (membership) => membership.isActive && requiredRoles.includes(membership.role as EventRole),
    );

    if (!hasMatchingRole) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Insufficient event permissions for this resource',
      });
    }

    return true;
  }
}
