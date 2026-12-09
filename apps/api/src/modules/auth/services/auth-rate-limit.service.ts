import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AUTH_ERROR_CODES, AUTH_LIMITS, AUTH_REDIS_KEYS } from '../constants/auth.constants';
import { PasswordService } from './password.service';

/**
 * Auth Brute-Force Rate Limiting Service (DEC-SEC-004, AC-SEC-03).
 * Enforces 5 failed login attempts / 15 minutes per IP + identifier, plus IP-wide and MFA/reset caps.
 */
@Injectable()
export class AuthRateLimitService {
  private readonly logger = new Logger(AuthRateLimitService.name);

  constructor(
    private readonly redis: RedisService,
    private readonly passwordService: PasswordService,
  ) {}

  async assertLoginAllowed(ipAddress: string, identifier: string): Promise<void> {
    const normalizedId = identifier.trim().toLowerCase();
    const idHash = this.passwordService.hashToken(normalizedId);
    const pairKey = AUTH_REDIS_KEYS.LOGIN_RL_PAIR(ipAddress, idHash);
    const ipKey = AUTH_REDIS_KEYS.LOGIN_RL_IP(ipAddress);

    try {
      const [pairRaw, ipRaw] = await Promise.all([this.redis.get(pairKey), this.redis.get(ipKey)]);
      const pairCount = pairRaw ? Number(pairRaw) : 0;
      const ipCount = ipRaw ? Number(ipRaw) : 0;

      if (pairCount >= AUTH_LIMITS.LOGIN_MAX_ATTEMPTS) {
        const ttl = await this.redis.ttl(pairKey);
        this.throwRateLimited(ttl > 0 ? ttl : AUTH_LIMITS.LOGIN_WINDOW_SECONDS);
      }

      if (ipCount >= AUTH_LIMITS.IP_LOGIN_MAX_ATTEMPTS) {
        const ttl = await this.redis.ttl(ipKey);
        this.throwRateLimited(ttl > 0 ? ttl : AUTH_LIMITS.LOGIN_WINDOW_SECONDS);
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.warn(`Login rate-limit check skipped (Redis error): ${(error as Error).message}`);
    }
  }

  async recordLoginFailure(ipAddress: string, identifier: string): Promise<void> {
    const normalizedId = identifier.trim().toLowerCase();
    const idHash = this.passwordService.hashToken(normalizedId);
    const pairKey = AUTH_REDIS_KEYS.LOGIN_RL_PAIR(ipAddress, idHash);
    const ipKey = AUTH_REDIS_KEYS.LOGIN_RL_IP(ipAddress);

    try {
      await Promise.all([
        this.redis.incrementWithWindow(pairKey, AUTH_LIMITS.LOGIN_WINDOW_SECONDS),
        this.redis.incrementWithWindow(ipKey, AUTH_LIMITS.LOGIN_WINDOW_SECONDS),
      ]);
    } catch (error) {
      this.logger.warn(`Failed to record login failure counter: ${(error as Error).message}`);
    }
  }

  async clearLoginFailures(ipAddress: string, identifier: string): Promise<void> {
    const normalizedId = identifier.trim().toLowerCase();
    const idHash = this.passwordService.hashToken(normalizedId);
    const pairKey = AUTH_REDIS_KEYS.LOGIN_RL_PAIR(ipAddress, idHash);

    try {
      await this.redis.del(pairKey);
    } catch (error) {
      this.logger.warn(`Failed to clear login failure counter: ${(error as Error).message}`);
    }
  }

  async consumeForgotPasswordQuota(ipAddress: string, email: string): Promise<void> {
    const emailHash = this.passwordService.hashToken(email.trim().toLowerCase());
    const ipKey = AUTH_REDIS_KEYS.FORGOT_RL_IP(ipAddress);
    const emailKey = AUTH_REDIS_KEYS.FORGOT_RL_EMAIL(emailHash);

    try {
      const [ipRes, emailRes] = await Promise.all([
        this.redis.incrementWithWindow(ipKey, AUTH_LIMITS.FORGOT_PASSWORD_WINDOW_SECONDS),
        this.redis.incrementWithWindow(emailKey, AUTH_LIMITS.FORGOT_PASSWORD_WINDOW_SECONDS),
      ]);

      if (
        ipRes.count > AUTH_LIMITS.FORGOT_PASSWORD_MAX_ATTEMPTS ||
        emailRes.count > AUTH_LIMITS.FORGOT_PASSWORD_MAX_ATTEMPTS
      ) {
        const retryAfter = Math.max(ipRes.ttlSeconds, emailRes.ttlSeconds);
        this.throwRateLimited(retryAfter);
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.warn(`Forgot-password rate-limit check skipped: ${(error as Error).message}`);
    }
  }

  async consumeMfaVerifyQuota(challengeTokenHash: string): Promise<void> {
    const key = AUTH_REDIS_KEYS.MFA_RL_CHALLENGE(challengeTokenHash);

    try {
      const res = await this.redis.incrementWithWindow(key, AUTH_LIMITS.MFA_VERIFY_WINDOW_SECONDS);
      if (res.count > AUTH_LIMITS.MFA_VERIFY_MAX_ATTEMPTS) {
        this.throwRateLimited(res.ttlSeconds);
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.warn(`MFA verify rate-limit check skipped: ${(error as Error).message}`);
    }
  }

  private throwRateLimited(retryAfterSeconds: number): never {
    throw new HttpException(
      {
        code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED,
        message: 'Too many authentication attempts. Please try again later.',
        retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
