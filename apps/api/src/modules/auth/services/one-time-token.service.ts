import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QUEUE_NAMES } from '@versport/shared';
import { Queue } from 'bullmq';
import type { ApiEnv } from '../../../config/env.schema';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AUTH_LIMITS, AUTH_REDIS_KEYS } from '../constants/auth.constants';
import { PasswordService } from './password.service';

export interface OneTimeTokenPayload {
  userId: string;
  purpose: 'reset' | 'activate' | 'mfa_challenge';
  issuedAt: number;
}

/**
 * One-Time Token Service (DEC-SEC-001 Option A, FR-13.1, FR-13.2, SRS-IF-INT-04).
 *
 * Manages single-use 256-bit CSPRNG tokens (TTL <= 24h) stored as SHA-256 hashes in Redis,
 * consumed atomically via GETDEL, and enqueues transactional emails onto BullMQ `QUEUE_NAMES.EMAILS`.
 */
@Injectable()
export class OneTimeTokenService implements OnModuleDestroy {
  private readonly logger = new Logger(OneTimeTokenService.name);
  private readonly appBaseUrl: string;
  private emailQueue: Queue | null = null;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly redis: RedisService,
    private readonly passwordService: PasswordService,
  ) {
    this.appBaseUrl = this.configService.get('APP_BASE_URL', { infer: true }).replace(/\/+$/, '');
  }

  async onModuleDestroy(): Promise<void> {
    if (this.emailQueue) {
      await this.emailQueue.close().catch(() => undefined);
    }
  }

  async createPasswordResetToken(
    userId: string,
    email: string,
    fullName: string,
    ttlSeconds: number = AUTH_LIMITS.RESET_TOKEN_TTL_SECONDS,
  ): Promise<{ token: string; expiresIn: number }> {
    const safeTtl = this.clampTtl(ttlSeconds);
    const token = this.passwordService.generateSecureToken(32);
    const tokenHash = this.passwordService.hashToken(token);

    const payload: OneTimeTokenPayload = {
      userId,
      purpose: 'reset',
      issuedAt: Date.now(),
    };

    await this.redis.set(AUTH_REDIS_KEYS.RESET_TOKEN(tokenHash), JSON.stringify(payload), safeTtl);

    const resetUrl = `${this.appBaseUrl}/reset-password?token=${encodeURIComponent(token)}`;
    await this.enqueueEmail('password-reset', {
      to: email,
      fullName,
      resetUrl,
      expiresInMinutes: Math.floor(safeTtl / 60),
    });

    return { token, expiresIn: safeTtl };
  }

  async consumePasswordResetToken(rawToken: string): Promise<OneTimeTokenPayload | null> {
    const tokenHash = this.passwordService.hashToken(rawToken);
    const raw = await this.redis.getdel(AUTH_REDIS_KEYS.RESET_TOKEN(tokenHash));
    return this.parsePayload(raw, 'reset');
  }

  /**
   * Publicly callable by future Account/Membership modules to send One-Time Activation links (<= 24h).
   */
  async createActivationToken(
    userId: string,
    email: string,
    fullName: string,
    ttlSeconds: number = AUTH_LIMITS.ACTIVATION_TOKEN_TTL_SECONDS,
  ): Promise<{ token: string; expiresIn: number }> {
    const safeTtl = this.clampTtl(ttlSeconds);
    const token = this.passwordService.generateSecureToken(32);
    const tokenHash = this.passwordService.hashToken(token);

    const payload: OneTimeTokenPayload = {
      userId,
      purpose: 'activate',
      issuedAt: Date.now(),
    };

    await this.redis.set(
      AUTH_REDIS_KEYS.ACTIVATION_TOKEN(tokenHash),
      JSON.stringify(payload),
      safeTtl,
    );

    const activationUrl = `${this.appBaseUrl}/activate?token=${encodeURIComponent(token)}`;
    await this.enqueueEmail('account-activation', {
      to: email,
      fullName,
      activationUrl,
      expiresInHours: Math.floor(safeTtl / 3600),
    });

    return { token, expiresIn: safeTtl };
  }

  async consumeActivationToken(rawToken: string): Promise<OneTimeTokenPayload | null> {
    const tokenHash = this.passwordService.hashToken(rawToken);
    const raw = await this.redis.getdel(AUTH_REDIS_KEYS.ACTIVATION_TOKEN(tokenHash));
    return this.parsePayload(raw, 'activate');
  }

  async createMfaChallengeToken(userId: string): Promise<{ token: string; expiresIn: number }> {
    const token = this.passwordService.generateSecureToken(32);
    const tokenHash = this.passwordService.hashToken(token);

    const payload: OneTimeTokenPayload = {
      userId,
      purpose: 'mfa_challenge',
      issuedAt: Date.now(),
    };

    await this.redis.set(
      AUTH_REDIS_KEYS.MFA_CHALLENGE(tokenHash),
      JSON.stringify(payload),
      AUTH_LIMITS.MFA_CHALLENGE_TTL_SECONDS,
    );

    return { token, expiresIn: AUTH_LIMITS.MFA_CHALLENGE_TTL_SECONDS };
  }

  async peekMfaChallengeToken(
    rawToken: string,
  ): Promise<{ payload: OneTimeTokenPayload; tokenHash: string } | null> {
    const tokenHash = this.passwordService.hashToken(rawToken);
    const raw = await this.redis.get(AUTH_REDIS_KEYS.MFA_CHALLENGE(tokenHash));
    const payload = this.parsePayload(raw, 'mfa_challenge');
    return payload ? { payload, tokenHash } : null;
  }

  async deleteMfaChallengeToken(tokenHash: string): Promise<void> {
    await this.redis.del(AUTH_REDIS_KEYS.MFA_CHALLENGE(tokenHash));
  }

  private clampTtl(ttlSeconds: number): number {
    if (ttlSeconds <= 0) {
      return AUTH_LIMITS.RESET_TOKEN_TTL_SECONDS;
    }
    return Math.min(ttlSeconds, AUTH_LIMITS.MAX_ONE_TIME_TOKEN_TTL_SECONDS);
  }

  private parsePayload(
    raw: string | null,
    expectedPurpose: OneTimeTokenPayload['purpose'],
  ): OneTimeTokenPayload | null {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as OneTimeTokenPayload;
      if (parsed.purpose !== expectedPurpose || typeof parsed.userId !== 'string') {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private async enqueueEmail(
    jobName: 'password-reset' | 'account-activation',
    data: Record<string, unknown>,
  ): Promise<void> {
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    if (nodeEnv === 'test') {
      return;
    }

    try {
      if (!this.emailQueue) {
        this.emailQueue = new Queue(QUEUE_NAMES.EMAILS, {
          connection: { url: this.configService.get('REDIS_URL', { infer: true }) },
          defaultJobOptions: {
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 100,
            removeOnFail: 500,
          },
        });
      }
      await this.emailQueue.add(jobName, data);
    } catch (error) {
      // Never leak token or fail reset request if worker queue is temporarily offline
      this.logger.warn(`Failed to enqueue ${jobName} email job: ${(error as Error).message}`);
    }
  }
}
