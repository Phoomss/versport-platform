import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { TenantAuthenticatedRequest } from '../interfaces/tenant-context.interfaces';

/**
 * Layer 4 Security Guard: Sport Scope Enforcement for Scorekeepers
 * (SRS v1.1.0 §8.3, FR-13.3, AC-FR-35).
 *
 * Allows Event Admins unconditionally within their event; restricts Scorekeepers strictly
 * to `sport_id` values present in their active `scorekeeper_assignments`.
 */
@Injectable()
export class SportScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const memberships = request.eventMemberships ?? [];

    if (memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN)) {
      return true;
    }

    const sportId = this.extractSportId(request);
    if (!sportId) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Sport scope could not be verified',
      });
    }

    const hasSportAccess = memberships.some(
      (m) =>
        m.isActive &&
        m.role === EVENT_ROLES.SCOREKEEPER &&
        m.assignedSportIds.includes(sportId),
    );

    if (!hasSportAccess) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You are not assigned as a scorekeeper for this sport',
      });
    }

    return true;
  }

  private extractSportId(request: TenantAuthenticatedRequest): string | null {
    const paramSportId = request.params?.sportId;
    if (typeof paramSportId === 'string' && paramSportId.trim()) {
      return paramSportId.trim();
    }
    const querySportId = request.query?.sportId;
    if (typeof querySportId === 'string' && querySportId.trim()) {
      return querySportId.trim();
    }
    const body = request.body as Record<string, unknown> | undefined;
    if (body && typeof body.sportId === 'string' && body.sportId.trim()) {
      return body.sportId.trim();
    }
    return null;
  }
}
