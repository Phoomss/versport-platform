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
import { AUTH_ERROR_CODES } from '../../modules/auth/constants/auth.constants';
import type { AuthenticatedUser } from '../../modules/auth/interfaces/auth.interfaces';
import { AuthSessionService } from '../../modules/auth/services/auth-session.service';
import { ALLOW_MUST_CHANGE_PASSWORD_KEY } from '../decorators/allow-must-change-password.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

type RequestWithUser = Request & { user?: AuthenticatedUser };

/**
 * Layer 1 Security Guard (Part B): Active User & Session Revocation Check
 * (SRS v1.1.0 §8.3, DEC-SEC-003, AC-SEC-02, FR-13.2).
 *
 * Verifies live `users.is_active` and `tokenValidAfterMs` via Redis-backed `AuthSessionService`
 * so suspended users and logged-out/password-changed sessions are rejected immediately.
 */
@Injectable()
export class ActiveUserGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authSessionService: AuthSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const tokenUser = request.user;
    if (!tokenUser) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Authentication required',
      });
    }

    const userState = await this.authSessionService.getUserAuthState(tokenUser.id);
    if (!userState) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Account not found',
      });
    }

    if (!userState.isActive) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    if (userState.tokenValidAfterMs > 0 && tokenUser.iatMs < userState.tokenValidAfterMs) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_REVOKED,
        message: 'Session has been revoked. Please log in again.',
      });
    }

    // Hydrate live user state onto request.user
    request.user = {
      ...tokenUser,
      username: userState.username,
      email: userState.email,
      fullName: userState.fullName,
      isSuperAdmin: userState.isSuperAdmin,
      isActive: userState.isActive,
      mfaEnabled: userState.mfaEnabled,
      mustChangePassword: userState.mustChangePassword,
    };

    if (userState.mustChangePassword) {
      const allowMustChangePassword = this.reflector.getAllAndOverride<boolean>(
        ALLOW_MUST_CHANGE_PASSWORD_KEY,
        [context.getHandler(), context.getClass()],
      );
      if (!allowMustChangePassword) {
        throw new ForbiddenException({
          code: AUTH_ERROR_CODES.PASSWORD_CHANGE_REQUIRED,
          message: 'Password change is required before accessing this resource',
        });
      }
    }

    return true;
  }
}
