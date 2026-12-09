import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ActiveUserGuard, JwtAuthGuard } from '../../common/guards';
import type { ApiEnv } from '../../config/env.schema';
import { AuthController } from './auth.controller';
import { AuthAuditService } from './services/auth-audit.service';
import { AuthCookieService } from './services/auth-cookie.service';
import { AuthRateLimitService } from './services/auth-rate-limit.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthService } from './services/auth.service';
import { MfaService } from './services/mfa.service';
import { OneTimeTokenService } from './services/one-time-token.service';
import { PasswordService } from './services/password.service';

/**
 * Domain Module: Auth (SRS v1.1.0 §8, FR-12.1, FR-13.2, DEC-SEC-001/003/004)
 * Scope: Argon2id login, JWT Access (15m) + Refresh Rotation & Reuse Detection (7d),
 *        HttpOnly Cookie + Double-Submit CSRF, MFA (TOTP), One-Time Activation/Reset Token (<= 24h),
 *        Rate Limit (5/15m) & Account Lockout (15m), and Global Layer 1 Security Guards.
 */
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<ApiEnv, true>) => ({
        secret: configService.get('JWT_ACCESS_SECRET', { infer: true }),
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    PasswordService,
    MfaService,
    AuthSessionService,
    AuthRateLimitService,
    OneTimeTokenService,
    AuthAuditService,
    AuthCookieService,
    AuthService,
    // Layer 1 Global Security Guards (executed in declaration order: JWT -> ActiveUser)
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ActiveUserGuard,
    },
  ],
  exports: [AuthSessionService, PasswordService, OneTimeTokenService, JwtModule],
})
export class AuthModule {}
