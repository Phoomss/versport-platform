import { Module } from '@nestjs/common';

/**
 * Domain Module: Auth (SRS v1.1.0 §8, DEC-SEC-001/003/004)
 * Scope: Argon2id login, JWT Access (15m) + Refresh Rotation (7d), MFA (TOTP),
 *        One-Time Activation/Reset Token (<= 24h), Rate Limit & Lockout.
 */
@Module({})
export class AuthModule {}
