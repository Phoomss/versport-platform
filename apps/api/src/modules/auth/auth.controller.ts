import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ApiBearerAuth,
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ERROR_CODES } from '@versport/shared';
import type { Request, Response } from 'express';
import { AllowMustChangePassword, CurrentUser, Public } from '../../common/decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { ApiEnv } from '../../config/env.schema';
import { AUTH_HEADERS } from './constants/auth.constants';
import {
  ActivateAccountInput,
  ActivateAccountSwaggerDto,
  activateAccountSchema,
  ChangePasswordInput,
  ChangePasswordSwaggerDto,
  changePasswordSchema,
  ForgotPasswordInput,
  ForgotPasswordSwaggerDto,
  forgotPasswordSchema,
  LoginInput,
  LoginSwaggerDto,
  loginSchema,
  MfaDisableInput,
  MfaDisableSwaggerDto,
  mfaDisableSchema,
  MfaEnableInput,
  MfaEnableSwaggerDto,
  mfaEnableSchema,
  MfaVerifyLoginInput,
  MfaVerifyLoginSwaggerDto,
  mfaVerifyLoginSchema,
  ResetPasswordInput,
  ResetPasswordSwaggerDto,
  resetPasswordSchema,
} from './dto/auth.schemas';
import type {
  AuthenticatedUser,
  AuthRequestMetadata,
  AuthSessionResponse,
  AuthUserProfile,
  JwtAccessPayload,
  MfaChallengeResponse,
  MfaSetupResponse,
} from './interfaces/auth.interfaces';
import { AuthCookieService } from './services/auth-cookie.service';
import { AuthService } from './services/auth.service';

/**
 * Authentication & Session Controller (`/api/v1/auth/*` — SRS-IF-API-02, FR-12.1, FR-13.2).
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly accessSecret: string;

  constructor(
    private readonly authService: AuthService,
    private readonly cookieService: AuthCookieService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<ApiEnv, true>,
  ) {
    this.accessSecret = this.configService.get('JWT_ACCESS_SECRET', { infer: true });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Authenticate with username/email and password (Argon2id + optional TOTP MFA)',
  })
  @ApiBody({ type: LoginSwaggerDto })
  @ApiResponse({ status: 200, description: 'Authenticated session or MFA challenge returned' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or invalid MFA code' })
  @ApiResponse({ status: 403, description: 'Account suspended' })
  @ApiResponse({ status: 422, description: 'Validation failed' })
  @ApiResponse({ status: 423, description: 'Account temporarily locked' })
  @ApiResponse({ status: 429, description: 'Rate limit exceeded' })
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponse | MfaChallengeResponse> {
    this.cookieService.applyNoStoreHeaders(response);
    const result = await this.authService.login(body, this.extractMetadata(request));

    if (result.kind === 'authenticated') {
      this.cookieService.setAuthCookies(
        response,
        result.refreshToken,
        result.csrfToken,
        result.refreshMaxAgeMs,
      );
    }

    return result.response;
  }

  @Public()
  @Post('mfa/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete MFA login using temporary mfaToken and 6-digit TOTP code' })
  @ApiBody({ type: MfaVerifyLoginSwaggerDto })
  @ApiResponse({ status: 200, description: 'MFA verified and session established' })
  @ApiResponse({ status: 401, description: 'Invalid/expired mfaToken or invalid TOTP code' })
  async verifyMfaLogin(
    @Body(new ZodValidationPipe(mfaVerifyLoginSchema)) body: MfaVerifyLoginInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponse> {
    this.cookieService.applyNoStoreHeaders(response);
    const result = await this.authService.verifyMfaLogin(body, this.extractMetadata(request));
    this.cookieService.setAuthCookies(
      response,
      result.refreshToken,
      result.csrfToken,
      result.refreshMaxAgeMs,
    );
    return result.response;
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate HttpOnly Refresh Token (with CSRF check & reuse detection)' })
  @ApiHeader({
    name: AUTH_HEADERS.CSRF_TOKEN,
    required: true,
    description: 'Double-submit CSRF token matching the versport_csrf_token cookie',
  })
  @ApiResponse({ status: 200, description: 'Access & Refresh tokens rotated' })
  @ApiResponse({ status: 401, description: 'Missing, expired, or reused refresh token' })
  @ApiResponse({ status: 403, description: 'Invalid CSRF token or suspended account' })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponse> {
    this.cookieService.applyNoStoreHeaders(response);
    this.cookieService.assertValidCsrf(request);

    const rawRefreshToken = this.cookieService.getRefreshTokenCookie(request);
    if (!rawRefreshToken) {
      this.cookieService.clearAuthCookies(response);
      throw new UnauthorizedException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Refresh token cookie is missing',
      });
    }

    try {
      const result = await this.authService.refresh(rawRefreshToken, this.extractMetadata(request));
      this.cookieService.setAuthCookies(
        response,
        result.refreshToken,
        result.csrfToken,
        result.refreshMaxAgeMs,
      );
      return result.response;
    } catch (error) {
      this.cookieService.clearAuthCookies(response);
      throw error;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke current Refresh Token and clear auth cookies' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.cookieService.applyNoStoreHeaders(response);
    const rawRefreshToken = this.cookieService.getRefreshTokenCookie(request);

    // Require CSRF validation when a refresh cookie is being revoked to prevent logout CSRF
    if (rawRefreshToken) {
      this.cookieService.assertValidCsrf(request);
    }

    const actorUserId = await this.tryExtractActorUserId(request);
    const result = await this.authService.logout(
      rawRefreshToken,
      actorUserId,
      this.extractMetadata(request),
    );
    this.cookieService.clearAuthCookies(response);
    return result;
  }

  @Post('logout-all')
  @AllowMustChangePassword()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Revoke all sessions and refresh tokens across all devices immediately',
  })
  @ApiResponse({ status: 200, description: 'All sessions revoked' })
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true; revokedSessions: number }> {
    this.cookieService.applyNoStoreHeaders(response);
    const result = await this.authService.logoutAll(user.id, this.extractMetadata(request));
    this.cookieService.clearAuthCookies(response);
    return result;
  }

  @Get('me')
  @AllowMustChangePassword()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return current authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile returned' })
  @ApiResponse({ status: 401, description: 'Unauthenticated or revoked session' })
  @ApiResponse({ status: 403, description: 'Account suspended' })
  async me(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserProfile> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.getMe(user.id);
  }

  @Post('change-password')
  @AllowMustChangePassword()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Change own password and revoke all existing refresh/access sessions (FR-13.2)',
  })
  @ApiBody({ type: ChangePasswordSwaggerDto })
  @ApiResponse({ status: 200, description: 'Password updated and prior sessions revoked' })
  @ApiResponse({ status: 401, description: 'Current password incorrect' })
  @ApiResponse({ status: 422, description: 'Password policy validation failed' })
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(changePasswordSchema)) body: ChangePasswordInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.cookieService.applyNoStoreHeaders(response);
    const result = await this.authService.changePassword(
      user.id,
      body,
      this.extractMetadata(request),
    );
    this.cookieService.clearAuthCookies(response);
    return result;
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request a one-time password reset link (TTL <= 24h, anti-enumeration)',
  })
  @ApiBody({ type: ForgotPasswordSwaggerDto })
  @ApiResponse({
    status: 200,
    description: 'Generic confirmation returned regardless of email existence',
  })
  @ApiResponse({ status: 429, description: 'Rate limit exceeded' })
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string }> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.forgotPassword(body, this.extractMetadata(request));
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset password using a single-use reset token and revoke all prior sessions',
  })
  @ApiBody({ type: ResetPasswordSwaggerDto })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 410, description: 'Reset token invalid, expired, or already used' })
  @ApiResponse({ status: 422, description: 'Password policy validation failed' })
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.cookieService.applyNoStoreHeaders(response);
    const result = await this.authService.resetPassword(body, this.extractMetadata(request));
    this.cookieService.clearAuthCookies(response);
    return result;
  }

  @Public()
  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activate an invited account and set initial password via one-time token (<= 24h)',
  })
  @ApiBody({ type: ActivateAccountSwaggerDto })
  @ApiResponse({ status: 200, description: 'Account activated successfully' })
  @ApiResponse({ status: 410, description: 'Activation token invalid, expired, or already used' })
  @ApiResponse({ status: 422, description: 'Password policy validation failed' })
  async activateAccount(
    @Body(new ZodValidationPipe(activateAccountSchema)) body: ActivateAccountInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.activateAccount(body, this.extractMetadata(request));
  }

  @Post('mfa/setup')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate a temporary TOTP secret and otpauth URI for MFA enrollment' })
  @ApiResponse({ status: 200, description: 'Pending MFA secret generated' })
  @ApiResponse({ status: 409, description: 'MFA is already enabled' })
  async setupMfa(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ): Promise<MfaSetupResponse> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.setupMfa(user.id);
  }

  @Post('mfa/enable')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify TOTP code and enable MFA on the authenticated account' })
  @ApiBody({ type: MfaEnableSwaggerDto })
  @ApiResponse({ status: 200, description: 'MFA enabled' })
  @ApiResponse({ status: 400, description: 'No pending MFA setup found' })
  @ApiResponse({ status: 401, description: 'Invalid TOTP code' })
  async enableMfa(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(mfaEnableSchema)) body: MfaEnableInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ mfaEnabled: true }> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.enableMfa(user.id, body, this.extractMetadata(request));
  }

  @Post('mfa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disable MFA after verifying current password and TOTP code' })
  @ApiBody({ type: MfaDisableSwaggerDto })
  @ApiResponse({ status: 200, description: 'MFA disabled' })
  @ApiResponse({ status: 401, description: 'Invalid password or TOTP code' })
  @ApiResponse({ status: 409, description: 'MFA is not enabled' })
  async disableMfa(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(mfaDisableSchema)) body: MfaDisableInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ mfaEnabled: false }> {
    this.cookieService.applyNoStoreHeaders(response);
    return this.authService.disableMfa(user.id, body, this.extractMetadata(request));
  }

  private extractMetadata(request: Request): AuthRequestMetadata {
    const forwardedFor = request.headers['x-forwarded-for'];
    const forwardedIp =
      typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0]?.trim()
        : Array.isArray(forwardedFor)
          ? forwardedFor[0]?.trim()
          : undefined;

    const ipAddress = forwardedIp || request.ip || request.socket?.remoteAddress || '127.0.0.1';
    const userAgent =
      typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'] : null;

    return { ipAddress, userAgent };
  }

  private async tryExtractActorUserId(request: Request): Promise<string | undefined> {
    const authHeader = request.headers.authorization;
    if (typeof authHeader !== 'string') return undefined;
    const [scheme, token] = authHeader.split(' ');
    if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) return undefined;

    try {
      const payload = await this.jwtService.verifyAsync<JwtAccessPayload>(token.trim(), {
        secret: this.accessSecret,
      });
      return payload.type === 'access' ? payload.sub : undefined;
    } catch {
      return undefined;
    }
  }
}
