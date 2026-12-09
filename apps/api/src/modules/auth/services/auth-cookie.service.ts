import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { ApiEnv } from '../../../config/env.schema';
import { AUTH_COOKIES, AUTH_ERROR_CODES, AUTH_HEADERS } from '../constants/auth.constants';
import { PasswordService } from './password.service';

const REFRESH_COOKIE_PATH = '/api/v1/auth';

/**
 * Auth Cookie, Cache-Control, and CSRF Double-Submit Helper (DEC-SEC-003, SRS-IF-API-02).
 */
@Injectable()
export class AuthCookieService {
  private readonly cookieSecure: boolean;
  private readonly cookieSameSite: 'lax' | 'strict' | 'none';
  private readonly allowedOrigins: Set<string>;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly passwordService: PasswordService,
  ) {
    this.cookieSecure = this.configService.get('COOKIE_SECURE', { infer: true });
    this.cookieSameSite = this.configService.get('COOKIE_SAME_SITE', { infer: true });
    const corsOrigins = this.configService.get('CORS_ORIGINS', { infer: true });
    this.allowedOrigins = new Set(
      corsOrigins
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean),
    );
  }

  applyNoStoreHeaders(response: Response): void {
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('Pragma', 'no-cache');
  }

  setAuthCookies(
    response: Response,
    refreshToken: string,
    csrfToken: string,
    maxAgeMs: number,
  ): void {
    const refreshOptions: CookieOptions = {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: REFRESH_COOKIE_PATH,
      maxAge: maxAgeMs,
    };

    const csrfOptions: CookieOptions = {
      httpOnly: false,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: '/',
      maxAge: maxAgeMs,
    };

    response.cookie(AUTH_COOKIES.REFRESH_TOKEN, refreshToken, refreshOptions);
    response.cookie(AUTH_COOKIES.CSRF_TOKEN, csrfToken, csrfOptions);
  }

  clearAuthCookies(response: Response): void {
    response.clearCookie(AUTH_COOKIES.REFRESH_TOKEN, {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: REFRESH_COOKIE_PATH,
    });
    response.clearCookie(AUTH_COOKIES.CSRF_TOKEN, {
      httpOnly: false,
      secure: this.cookieSecure,
      sameSite: this.cookieSameSite,
      path: '/',
    });
  }

  getRefreshTokenCookie(request: Request): string | undefined {
    const cookies = request.cookies as Record<string, unknown> | undefined;
    const raw = cookies?.[AUTH_COOKIES.REFRESH_TOKEN];
    return typeof raw === 'string' && raw.length > 0 ? raw : undefined;
  }

  /**
   * Validates Origin allowlist (when Origin header is sent by browsers) and Double-Submit CSRF token
   * (`X-CSRF-Token` header === `versport_csrf_token` cookie via constant-time comparison).
   */
  assertValidCsrf(request: Request): void {
    const originHeader = request.headers.origin;
    if (typeof originHeader === 'string' && originHeader.trim().length > 0) {
      const normalizedOrigin = originHeader.trim().replace(/\/+$/, '');
      if (!this.allowedOrigins.has(normalizedOrigin)) {
        throw new ForbiddenException({
          code: AUTH_ERROR_CODES.CSRF_INVALID,
          message: 'Request origin is not allowed',
        });
      }
    }

    const cookies = request.cookies as Record<string, unknown> | undefined;
    const cookieToken = cookies?.[AUTH_COOKIES.CSRF_TOKEN];
    const headerToken = request.headers[AUTH_HEADERS.CSRF_TOKEN];

    if (
      typeof cookieToken !== 'string' ||
      cookieToken.length < 16 ||
      typeof headerToken !== 'string' ||
      headerToken.length < 16
    ) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.CSRF_INVALID,
        message: 'Missing or invalid CSRF token',
      });
    }

    if (!this.passwordService.timingSafeEqualStrings(cookieToken, headerToken)) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.CSRF_INVALID,
        message: 'CSRF token mismatch',
      });
    }
  }
}
