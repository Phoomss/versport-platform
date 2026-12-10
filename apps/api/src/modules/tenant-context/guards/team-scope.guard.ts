import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { TenantAuthenticatedRequest } from '../interfaces/tenant-context.interfaces';

/**
 * Layer 4 Security Guard: Team Scope Enforcement for Team Managers
 * (SRS v1.1.0 §8.3, AC-SEC-08).
 *
 * Allows Event Admins unconditionally within their event; restricts Team Managers strictly
 * to their assigned `team_id`.
 */
@Injectable()
export class TeamScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const memberships = request.eventMemberships ?? [];

    if (request.user?.isSuperAdmin) {
      return true;
    }

    if (memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN)) {
      return true;
    }

    const teamId = this.extractTeamId(request);
    if (!teamId) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Team scope could not be verified',
      });
    }

    const hasTeamAccess = memberships.some(
      (m) => m.isActive && m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId === teamId,
    );

    if (!hasTeamAccess) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You do not have team manager permissions for this team',
      });
    }

    return true;
  }

  private extractTeamId(request: TenantAuthenticatedRequest): string | null {
    const paramTeamId = request.params?.teamId;
    if (typeof paramTeamId === 'string' && paramTeamId.trim()) {
      return paramTeamId.trim();
    }
    const queryTeamId = request.query?.teamId;
    if (typeof queryTeamId === 'string' && queryTeamId.trim()) {
      return queryTeamId.trim();
    }
    const body = request.body as Record<string, unknown> | undefined;
    if (body && typeof body.teamId === 'string' && body.teamId.trim()) {
      return body.teamId.trim();
    }
    return null;
  }
}
