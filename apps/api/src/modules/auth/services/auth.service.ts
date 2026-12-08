import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { generateUuidV7, type User } from '@versport/database';
import type { ApiEnv } from '../../../config/env.schema';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { AUTH_AUDIT_ACTIONS, AUTH_ERROR_CODES, AUTH_LIMITS } from '../constants/auth.constants';
import type {
  ActivateAccountInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  MfaDisableInput,
  MfaEnableInput,
  MfaVerifyLoginInput,
  ResetPasswordInput,
} from '../dto/auth.schemas';
import type {
  AuthRequestMetadata,
  AuthSessionResponse,
  AuthUserProfile,
  JwtAccessPayload,
  LoginResult,
  MfaSetupResponse,
  RefreshResult,
} from '../interfaces/auth.interfaces';
import { AuthAuditService } from './auth-audit.service';
import { AuthRateLimitService } from './auth-rate-limit.service';
import { AuthSessionService } from './auth-session.service';
import { MfaService } from './mfa.service';
import { OneTimeTokenService } from './one-time-token.service';
import { PasswordService } from './password.service';

const FORGOT_PASSWORD_GENERIC_MESSAGE =
  'If an active account exists for that email, a password reset link has been sent.';

/**
 * Core Authentication Service (FR-12.1, FR-13.2, SRS-IF-API-02, DEC-SEC-001/003/004).
 */
@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly accessExpiresInSeconds: number;
  private readonly refreshExpiresInSeconds: number;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly prisma: TenantPrismaService,
    private readonly jwtService: JwtService,
    private readonly passwordService: PasswordService,
    private readonly mfaService: MfaService,
    private readonly authSessionService: AuthSessionService,
    private readonly rateLimitService: AuthRateLimitService,
    private readonly oneTimeTokenService: OneTimeTokenService,
    private readonly auditService: AuthAuditService,
  ) {
    this.accessSecret = this.configService.get('JWT_ACCESS_SECRET', { infer: true });
    this.accessExpiresInSeconds = this.passwordService.parseDurationToSeconds(
      this.configService.get('JWT_ACCESS_EXPIRES_IN', { infer: true }),
      15 * 60,
    );
    this.refreshExpiresInSeconds = this.passwordService.parseDurationToSeconds(
      this.configService.get('JWT_REFRESH_EXPIRES_IN', { infer: true }),
      7 * 24 * 60 * 60,
    );
  }

  async login(input: LoginInput, metadata: AuthRequestMetadata): Promise<LoginResult> {
    await this.rateLimitService.assertLoginAllowed(metadata.ipAddress, input.identifier);

    const user = await this.prisma.platform.user.findFirst({
      where: {
        OR: [{ username: input.identifier }, { email: input.identifier }],
      },
    });

    if (!user) {
      await this.passwordService.verifyDummyPassword(input.password);
      await this.rateLimitService.recordLoginFailure(metadata.ipAddress, input.identifier);
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.LOGIN_FAILED,
        reason: 'Invalid credentials',
        metadata,
      });
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'Invalid username/email or password',
      });
    }

    const nowMs = Date.now();
    if (user.lockedUntil && user.lockedUntil.getTime() > nowMs) {
      const retryAfterSeconds = Math.ceil((user.lockedUntil.getTime() - nowMs) / 1000);
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.LOGIN_LOCKED,
        userId: user.id,
        reason: 'Account temporarily locked due to failed attempts',
        metadata,
      });
      throw new HttpException(
        {
          code: AUTH_ERROR_CODES.ACCOUNT_LOCKED,
          message: 'Account is temporarily locked due to repeated failed login attempts',
          retryAfterSeconds,
        },
        HttpStatus.LOCKED,
      );
    }

    const isPasswordValid = await this.passwordService.verifyPassword(
      user.passwordHash,
      input.password,
    );

    if (!isPasswordValid) {
      await this.handleFailedCredentialAttempt(
        user,
        input.identifier,
        metadata,
        'Invalid password',
      );
    }

    if (!user.isActive) {
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.LOGIN_SUSPENDED,
        userId: user.id,
        reason: 'Suspended account login attempt',
        metadata,
      });
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    if (user.mfaEnabled && user.mfaSecret) {
      if (!input.totpCode) {
        const challenge = await this.oneTimeTokenService.createMfaChallengeToken(user.id);
        await this.auditService.log({
          action: AUTH_AUDIT_ACTIONS.LOGIN_MFA_CHALLENGED,
          userId: user.id,
          metadata,
        });
        return {
          kind: 'mfa_required',
          response: {
            mfaRequired: true,
            mfaToken: challenge.token,
            expiresIn: challenge.expiresIn,
          },
        };
      }

      const isTotpValid = await this.mfaService.verifyUserCode(
        user.id,
        user.mfaSecret,
        input.totpCode,
      );
      if (!isTotpValid) {
        await this.rateLimitService.recordLoginFailure(metadata.ipAddress, input.identifier);
        await this.auditService.log({
          action: AUTH_AUDIT_ACTIONS.LOGIN_FAILED,
          userId: user.id,
          reason: 'Invalid MFA code',
          metadata,
        });
        throw new UnauthorizedException({
          code: AUTH_ERROR_CODES.INVALID_MFA_CODE,
          message: 'Invalid MFA verification code',
        });
      }
    }

    await this.rateLimitService.clearLoginFailures(metadata.ipAddress, input.identifier);
    return this.issueNewSession(user, metadata);
  }

  async verifyMfaLogin(
    input: MfaVerifyLoginInput,
    metadata: AuthRequestMetadata,
  ): Promise<Extract<LoginResult, { kind: 'authenticated' }>> {
    const challenge = await this.oneTimeTokenService.peekMfaChallengeToken(input.mfaToken);
    if (!challenge) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'MFA challenge token is invalid or has expired',
      });
    }

    await this.rateLimitService.consumeMfaVerifyQuota(challenge.tokenHash);

    const user = await this.prisma.platform.user.findUnique({
      where: { id: challenge.payload.userId },
    });

    if (!user) {
      await this.oneTimeTokenService.deleteMfaChallengeToken(challenge.tokenHash);
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'Authentication failed',
      });
    }

    if (!user.isActive) {
      await this.oneTimeTokenService.deleteMfaChallengeToken(challenge.tokenHash);
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    const nowMs = Date.now();
    if (user.lockedUntil && user.lockedUntil.getTime() > nowMs) {
      await this.oneTimeTokenService.deleteMfaChallengeToken(challenge.tokenHash);
      throw new HttpException(
        {
          code: AUTH_ERROR_CODES.ACCOUNT_LOCKED,
          message: 'Account is temporarily locked',
          retryAfterSeconds: Math.ceil((user.lockedUntil.getTime() - nowMs) / 1000),
        },
        HttpStatus.LOCKED,
      );
    }

    if (!user.mfaEnabled || !user.mfaSecret) {
      await this.oneTimeTokenService.deleteMfaChallengeToken(challenge.tokenHash);
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_MFA_CODE,
        message: 'MFA is not enabled on this account',
      });
    }

    const isValid = await this.mfaService.verifyUserCode(user.id, user.mfaSecret, input.totpCode);
    if (!isValid) {
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.LOGIN_FAILED,
        userId: user.id,
        reason: 'Invalid MFA code during challenge verification',
        metadata,
      });
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_MFA_CODE,
        message: 'Invalid MFA verification code',
      });
    }

    await this.oneTimeTokenService.deleteMfaChallengeToken(challenge.tokenHash);
    return this.issueNewSession(user, metadata);
  }

  /**
   * Rotates a Refresh Token inside an ACID transaction with Reuse Detection (`DEC-SEC-003`, `AC-SEC-01`).
   * Presenting an already-revoked or already-rotated refresh token revokes the entire token family.
   */
  async refresh(rawRefreshToken: string, metadata: AuthRequestMetadata): Promise<RefreshResult> {
    const tokenHash = this.passwordService.hashToken(rawRefreshToken);

    const existing = await this.prisma.platform.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existing) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Refresh token is invalid or expired',
      });
    }

    if (existing.revokedAt !== null || existing.replacedById !== null) {
      await this.revokeTokenFamily(existing.tokenFamilyId, existing.userId, existing.id, metadata);
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_REUSE_DETECTED,
        message: 'Refresh token reuse detected. Session family has been revoked.',
      });
    }

    const now = new Date();
    if (existing.expiresAt.getTime() <= now.getTime()) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Refresh token has expired',
      });
    }

    if (!existing.user.isActive) {
      await this.prisma.platform.refreshToken.updateMany({
        where: { tokenFamilyId: existing.tokenFamilyId, revokedAt: null },
        data: { revokedAt: now },
      });
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    const nextRawRefreshToken = this.passwordService.generateSecureToken(32);
    const nextRefreshHash = this.passwordService.hashToken(nextRawRefreshToken);
    const nextExpiresAt = new Date(now.getTime() + this.refreshExpiresInSeconds * 1000);

    let rotationSucceeded = false;
    await this.prisma.platform
      .$transaction(async (tx) => {
        const created = await tx.refreshToken.create({
          data: {
            userId: existing.userId,
            tokenHash: nextRefreshHash,
            tokenFamilyId: existing.tokenFamilyId,
            expiresAt: nextExpiresAt,
          },
        });

        const updated = await tx.refreshToken.updateMany({
          where: {
            id: existing.id,
            revokedAt: null,
            replacedById: null,
          },
          data: {
            revokedAt: now,
            replacedById: created.id,
          },
        });

        if (updated.count !== 1) {
          // Another concurrent request already rotated this token; abort this transaction
          throw new ConflictException('CONCURRENT_REFRESH_RACE');
        }

        rotationSucceeded = true;
      })
      .catch(async (err: unknown) => {
        if (err instanceof ConflictException && err.message === 'CONCURRENT_REFRESH_RACE') {
          await this.revokeTokenFamily(
            existing.tokenFamilyId,
            existing.userId,
            existing.id,
            metadata,
          );
          throw new UnauthorizedException({
            code: AUTH_ERROR_CODES.TOKEN_REUSE_DETECTED,
            message: 'Refresh token reuse detected. Session family has been revoked.',
          });
        }
        throw err;
      });

    if (!rotationSucceeded) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Unable to rotate refresh token',
      });
    }

    const accessToken = await this.signAccessToken(existing.user, now.getTime());
    const csrfToken = this.passwordService.generateSecureToken(32);

    await this.authSessionService.warmUserCache(existing.user);
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.REFRESH_ROTATED,
      userId: existing.userId,
      targetTable: 'refresh_tokens',
      targetId: existing.id,
      metadata,
    });

    return {
      response: this.buildSessionResponse(existing.user, accessToken, csrfToken),
      refreshToken: nextRawRefreshToken,
      refreshMaxAgeMs: this.refreshExpiresInSeconds * 1000,
      csrfToken,
    };
  }

  async logout(
    rawRefreshToken: string | undefined,
    actorUserId: string | undefined,
    metadata: AuthRequestMetadata,
  ): Promise<{ success: true }> {
    let resolvedUserId = actorUserId ?? null;

    if (rawRefreshToken) {
      const tokenHash = this.passwordService.hashToken(rawRefreshToken);
      const tokenRecord = await this.prisma.platform.refreshToken.findUnique({
        where: { tokenHash },
      });

      if (tokenRecord) {
        resolvedUserId = resolvedUserId ?? tokenRecord.userId;
        if (tokenRecord.revokedAt === null) {
          await this.prisma.platform.refreshToken.update({
            where: { id: tokenRecord.id },
            data: { revokedAt: new Date() },
          });
        }
      }
    }

    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.LOGOUT,
      userId: resolvedUserId,
      metadata,
    });

    return { success: true };
  }

  async logoutAll(
    userId: string,
    metadata: AuthRequestMetadata,
  ): Promise<{ success: true; revokedSessions: number }> {
    const revokedSessions = await this.authSessionService.invalidateAllUserSessions(userId);

    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.LOGOUT_ALL,
      userId,
      details: { revoked_sessions: revokedSessions },
      metadata,
    });

    return { success: true, revokedSessions };
  }

  async getMe(userId: string): Promise<AuthUserProfile> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    return this.toUserProfile(user);
  }

  async changePassword(
    userId: string,
    input: ChangePasswordInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ success: true }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    const currentMatches = await this.passwordService.verifyPassword(
      user.passwordHash,
      input.currentPassword,
    );
    if (!currentMatches) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'Current password is incorrect',
      });
    }

    const newHash = await this.passwordService.hashPassword(input.newPassword);
    const now = new Date();

    const updatedUser = await this.prisma.platform.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          passwordChangedAt: now,
          mustChangePassword: false,
        },
      });

      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });

      return updated;
    });

    await this.authSessionService.warmUserCache(updatedUser, now.getTime());
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.PASSWORD_CHANGED,
      userId: user.id,
      metadata,
    });

    return { success: true };
  }

  async forgotPassword(
    input: ForgotPasswordInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ message: string }> {
    await this.rateLimitService.consumeForgotPasswordQuota(metadata.ipAddress, input.email);

    const user = await this.prisma.platform.user.findUnique({
      where: { email: input.email },
    });

    if (user && user.isActive) {
      await this.oneTimeTokenService.createPasswordResetToken(user.id, user.email, user.fullName);
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.PASSWORD_RESET_REQUESTED,
        userId: user.id,
        metadata,
      });
    }

    return { message: FORGOT_PASSWORD_GENERIC_MESSAGE };
  }

  async resetPassword(
    input: ResetPasswordInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ success: true }> {
    const tokenPayload = await this.oneTimeTokenService.consumePasswordResetToken(input.token);
    if (!tokenPayload) {
      throw new GoneException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Password reset token is invalid, expired, or has already been used',
      });
    }

    const user = await this.prisma.platform.user.findUnique({
      where: { id: tokenPayload.userId },
    });

    if (!user) {
      throw new GoneException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Password reset token is invalid or expired',
      });
    }

    if (!user.isActive) {
      throw new ForbiddenException({
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    const newHash = await this.passwordService.hashPassword(input.newPassword);
    const now = new Date();

    const updatedUser = await this.prisma.platform.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          passwordChangedAt: now,
          mustChangePassword: false,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      });

      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });

      return updated;
    });

    await this.authSessionService.warmUserCache(updatedUser, now.getTime());
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.PASSWORD_RESET_COMPLETED,
      userId: user.id,
      metadata,
    });

    return { success: true };
  }

  async activateAccount(
    input: ActivateAccountInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ success: true }> {
    const tokenPayload = await this.oneTimeTokenService.consumeActivationToken(input.token);
    if (!tokenPayload) {
      throw new GoneException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Activation token is invalid, expired, or has already been used',
      });
    }

    const user = await this.prisma.platform.user.findUnique({
      where: { id: tokenPayload.userId },
    });

    if (!user) {
      throw new GoneException({
        code: AUTH_ERROR_CODES.TOKEN_EXPIRED,
        message: 'Activation token is invalid or expired',
      });
    }

    const newHash = await this.passwordService.hashPassword(input.password);
    const now = new Date();

    const updatedUser = await this.prisma.platform.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          isActive: true,
          passwordChangedAt: now,
          mustChangePassword: false,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      });

      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });

      return updated;
    });

    await this.authSessionService.warmUserCache(updatedUser, now.getTime());
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.ACCOUNT_ACTIVATED,
      userId: user.id,
      metadata,
    });

    return { success: true };
  }

  async setupMfa(userId: string): Promise<MfaSetupResponse> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'User not found',
      });
    }

    if (user.mfaEnabled) {
      throw new ConflictException({
        code: AUTH_ERROR_CODES.MFA_ALREADY_ENABLED,
        message: 'MFA is already enabled on this account',
      });
    }

    const { secret, otpauthUrl, issuer } = this.mfaService.generateSecret(user.email);
    await this.mfaService.storePendingSetup(user.id, secret);

    return {
      secret,
      otpauthUrl,
      issuer,
      expiresIn: AUTH_LIMITS.MFA_SETUP_TTL_SECONDS,
    };
  }

  async enableMfa(
    userId: string,
    input: MfaEnableInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ mfaEnabled: true }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'User not found',
      });
    }

    if (user.mfaEnabled) {
      throw new ConflictException({
        code: AUTH_ERROR_CODES.MFA_ALREADY_ENABLED,
        message: 'MFA is already enabled on this account',
      });
    }

    const pendingSecret = await this.mfaService.getPendingSetup(user.id);
    if (!pendingSecret) {
      throw new BadRequestException({
        code: AUTH_ERROR_CODES.MFA_SETUP_NOT_FOUND,
        message: 'No pending MFA setup found. Please initiate MFA setup first.',
      });
    }

    if (!this.mfaService.verifyRawCode(pendingSecret, input.totpCode)) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_MFA_CODE,
        message: 'Invalid MFA verification code',
      });
    }

    const encryptedSecret = this.mfaService.encryptSecret(pendingSecret);
    const updatedUser = await this.prisma.platform.user.update({
      where: { id: user.id },
      data: {
        mfaSecret: encryptedSecret,
        mfaEnabled: true,
      },
    });

    await this.mfaService.clearPendingSetup(user.id);
    await this.authSessionService.warmUserCache(updatedUser);
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.MFA_ENABLED,
      userId: user.id,
      metadata,
    });

    return { mfaEnabled: true };
  }

  async disableMfa(
    userId: string,
    input: MfaDisableInput,
    metadata: AuthRequestMetadata,
  ): Promise<{ mfaEnabled: false }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'User not found',
      });
    }

    if (!user.mfaEnabled || !user.mfaSecret) {
      throw new ConflictException({
        code: AUTH_ERROR_CODES.MFA_NOT_ENABLED,
        message: 'MFA is not enabled on this account',
      });
    }

    const passwordMatches = await this.passwordService.verifyPassword(
      user.passwordHash,
      input.currentPassword,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
        message: 'Current password is incorrect',
      });
    }

    const totpValid = await this.mfaService.verifyUserCode(user.id, user.mfaSecret, input.totpCode);
    if (!totpValid) {
      throw new UnauthorizedException({
        code: AUTH_ERROR_CODES.INVALID_MFA_CODE,
        message: 'Invalid MFA verification code',
      });
    }

    const updatedUser = await this.prisma.platform.user.update({
      where: { id: user.id },
      data: {
        mfaSecret: null,
        mfaEnabled: false,
      },
    });

    await this.authSessionService.warmUserCache(updatedUser);
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.MFA_DISABLED,
      userId: user.id,
      metadata,
    });

    return { mfaEnabled: false };
  }

  // ===========================================================================
  // Internal helpers
  // ===========================================================================

  private async handleFailedCredentialAttempt(
    user: User,
    identifier: string,
    metadata: AuthRequestMetadata,
    reason: string,
  ): Promise<never> {
    const nextFailedCount = user.failedLoginCount + 1;
    const shouldLock = nextFailedCount >= AUTH_LIMITS.LOGIN_MAX_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + AUTH_LIMITS.ACCOUNT_LOCKOUT_SECONDS * 1000)
      : null;

    await this.prisma.platform.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: nextFailedCount,
        lockedUntil,
      },
    });

    await this.rateLimitService.recordLoginFailure(metadata.ipAddress, identifier);

    if (shouldLock) {
      await this.auditService.log({
        action: AUTH_AUDIT_ACTIONS.LOGIN_LOCKED,
        userId: user.id,
        reason: `${reason}; locked for ${AUTH_LIMITS.ACCOUNT_LOCKOUT_SECONDS}s`,
        details: { failed_login_count: nextFailedCount },
        metadata,
      });

      throw new HttpException(
        {
          code: AUTH_ERROR_CODES.ACCOUNT_LOCKED,
          message: 'Account has been temporarily locked due to too many failed login attempts',
          retryAfterSeconds: AUTH_LIMITS.ACCOUNT_LOCKOUT_SECONDS,
        },
        HttpStatus.LOCKED,
      );
    }

    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.LOGIN_FAILED,
      userId: user.id,
      reason,
      details: { failed_login_count: nextFailedCount },
      metadata,
    });

    throw new UnauthorizedException({
      code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
      message: 'Invalid username/email or password',
    });
  }

  private async issueNewSession(
    user: User,
    metadata: AuthRequestMetadata,
  ): Promise<Extract<LoginResult, { kind: 'authenticated' }>> {
    const now = new Date();
    const rawRefreshToken = this.passwordService.generateSecureToken(32);
    const refreshTokenHash = this.passwordService.hashToken(rawRefreshToken);
    const tokenFamilyId = generateUuidV7();
    const refreshExpiresAt = new Date(now.getTime() + this.refreshExpiresInSeconds * 1000);

    const updatedUser = await this.prisma.platform.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: 0,
          lockedUntil: null,
          lastLoginAt: now,
        },
      });

      await tx.refreshToken.create({
        data: {
          userId: user.id,
          tokenHash: refreshTokenHash,
          tokenFamilyId,
          expiresAt: refreshExpiresAt,
        },
      });

      return updated;
    });

    const accessToken = await this.signAccessToken(updatedUser, now.getTime());
    const csrfToken = this.passwordService.generateSecureToken(32);

    await this.authSessionService.warmUserCache(updatedUser);
    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.LOGIN_SUCCESS,
      userId: updatedUser.id,
      metadata,
    });

    return {
      kind: 'authenticated',
      response: this.buildSessionResponse(updatedUser, accessToken, csrfToken),
      refreshToken: rawRefreshToken,
      refreshMaxAgeMs: this.refreshExpiresInSeconds * 1000,
      csrfToken,
    };
  }

  private async revokeTokenFamily(
    tokenFamilyId: string,
    userId: string,
    reusedTokenId: string,
    metadata: AuthRequestMetadata,
  ): Promise<void> {
    await this.prisma.platform.refreshToken.updateMany({
      where: {
        tokenFamilyId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    await this.auditService.log({
      action: AUTH_AUDIT_ACTIONS.REFRESH_REUSE_DETECTED,
      userId,
      targetTable: 'refresh_tokens',
      targetId: reusedTokenId,
      reason:
        'Detected reuse of already rotated/revoked refresh token; revoked entire token family',
      details: { token_family_id: tokenFamilyId },
      metadata,
    });
  }

  private async signAccessToken(user: User, issuedAtMs: number): Promise<string> {
    const payload: JwtAccessPayload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      isSuperAdmin: user.isSuperAdmin,
      jti: generateUuidV7(),
      iatMs: issuedAtMs,
      type: 'access',
    };

    return this.jwtService.signAsync(payload, {
      secret: this.accessSecret,
      expiresIn: this.accessExpiresInSeconds,
    });
  }

  private buildSessionResponse(
    user: User,
    accessToken: string,
    csrfToken: string,
  ): AuthSessionResponse {
    return {
      mfaRequired: false,
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.accessExpiresInSeconds,
      csrfToken,
      user: this.toUserProfile(user),
    };
  }

  private toUserProfile(user: User): AuthUserProfile {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      isSuperAdmin: user.isSuperAdmin,
      isActive: user.isActive,
      mfaEnabled: user.mfaEnabled,
      mustChangePassword: user.mustChangePassword,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      passwordChangedAt: user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null,
    };
  }
}
