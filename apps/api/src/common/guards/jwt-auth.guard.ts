import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ERROR_CODES } from '@versport/shared';
import type { Request } from 'express';
import type { ApiEnv } from '../../config/env.schema';
import { AUTH_ERROR_CODES } from '../../modules/auth/constants/auth.constants';
import type {
  AuthenticatedUser,
  JwtAccessPayload,
} from '../../modules/auth/interfaces/auth.interfaces';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

type RequestWithUser = Request & { user?: AuthenticatedUser };

/**
 * Layer 1 Security Guard (Part A): JWT Access Token Verification (SRS v1.1.0 §8.3, DEC-SEC-003).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly accessSecret: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<ApiEnv, true>,
  ) {
    this.accessSecret = this.configService.get('JWT_ACCESS_SECRET', { infer: true });
  }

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
    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Missing or invalid authorization token',
      });
    }

    let payload: JwtAccessPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtAccessPayload>(token, {
        secret: this.accessSecret,
      });
    } catch (error) {
      const errName = (error as Error)?.name;
      if (errName === 'TokenExpiredError') {
        throw new UnauthorizedException({
          code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
          message: 'Access token has expired',
        });
      }
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid access token',
      });
    }

    if (payload.type !== 'access' || typeof payload.sub !== 'string' || !payload.sub) {
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Invalid access token payload',
      });
    }

    request.user = {
      id: payload.sub,
      username: payload.username,
      email: payload.email,
      fullName: '',
      isSuperAdmin: Boolean(payload.isSuperAdmin),
      isActive: true,
      mfaEnabled: false,
      mustChangePassword: false,
      jti: payload.jti ?? '',
      iatMs:
        typeof payload.iatMs === 'number'
          ? payload.iatMs
          : typeof payload.iat === 'number'
            ? payload.iat * 1000
            : 0,
    };

    return true;
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (typeof authHeader !== 'string') {
      return null;
    }
    const [scheme, token] = authHeader.split(' ');
    if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
      return null;
    }
    return token.trim() || null;
  }
}
