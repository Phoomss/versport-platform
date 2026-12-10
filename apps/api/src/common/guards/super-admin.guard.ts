import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERROR_CODES } from '@versport/shared';
import type { Request } from 'express';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import type { AuthenticatedUser } from '../../modules/auth/interfaces/auth.interfaces';
import { REQUIRE_SUPER_ADMIN_KEY } from '../decorators/require-super-admin.decorator';
import { extractRequestMetadata, normalizeIpAddress } from '../utils/request-metadata.util';

type RequestWithUser = Request & { user?: AuthenticatedUser };

/**
 * Platform Super Admin Guard (`ROLE-05` / `PERM-ACC-03` / `DEC-SEC-001` / `AC-SEC-05`).
 *
 * Rejects non-super-admin callers (including Event Admins attempting cross-tenant
 * global account escalation) with 403 Forbidden and records a security audit event.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: TenantPrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const requireSuperAdmin = this.reflector.getAllAndOverride<boolean>(REQUIRE_SUPER_ADMIN_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requireSuperAdmin === false) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Authentication required',
      });
    }

    if (!user.isSuperAdmin) {
      await this.recordSecurityDenial(user.id, request);
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Platform super admin privileges are required',
      });
    }

    return true;
  }

  private async recordSecurityDenial(userId: string, request: Request): Promise<void> {
    try {
      const metadata = extractRequestMetadata(request);
      await this.prisma.platform.auditLog.create({
        data: {
          eventId: null,
          userId,
          action: 'SECURITY_SUPER_ADMIN_ACCESS_DENIED',
          targetTable: 'users',
          targetId: null,
          newValue: {
            schema_version: 1,
            method: request.method,
            path: request.originalUrl ?? request.url,
          },
          reason: 'Non-super-admin attempted to access a platform-admin endpoint',
          ipAddress: normalizeIpAddress(metadata.ipAddress),
          userAgent: metadata.userAgent?.slice(0, 512) ?? null,
        },
      });
    } catch {
      // Never swallow the 403 rejection if audit logging encounters a transient error
    }
  }
}
