import { Injectable, Logger } from '@nestjs/common';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AUTH_LIMITS, AUTH_REDIS_KEYS } from '../constants/auth.constants';
import type { UserAuthCacheState } from '../interfaces/auth.interfaces';

/**
 * Auth Session & Active-User Cache Service (DEC-SEC-003, AC-SEC-02).
 *
 * Publicly exported by AuthModule so other domain modules (e.g. Platform Account Admin)
 * can immediately revoke sessions or mark a user suspended without coupling to Auth internals.
 */
@Injectable()
export class AuthSessionService {
  private readonly logger = new Logger(AuthSessionService.name);

  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
  ) {}

  async getUserAuthState(userId: string): Promise<UserAuthCacheState | null> {
    const cacheKey = AUTH_REDIS_KEYS.USER_STATE(userId);

    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as UserAuthCacheState;
      }
    } catch (error) {
      this.logger.warn(
        `Redis cache read failed for user auth state; falling back to PostgreSQL: ${(error as Error).message}`,
      );
    }

    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        isSuperAdmin: true,
        isActive: true,
        mfaEnabled: true,
        mustChangePassword: true,
        passwordChangedAt: true,
      },
    });

    if (!user) {
      return null;
    }

    const state: UserAuthCacheState = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      isSuperAdmin: user.isSuperAdmin,
      isActive: user.isActive,
      mfaEnabled: user.mfaEnabled,
      mustChangePassword: user.mustChangePassword,
      tokenValidAfterMs: user.passwordChangedAt ? user.passwordChangedAt.getTime() : 0,
    };

    await this.writeCache(state);
    return state;
  }

  async warmUserCache(
    user: {
      id: string;
      username: string;
      email: string;
      fullName: string;
      isSuperAdmin: boolean;
      isActive: boolean;
      mfaEnabled: boolean;
      mustChangePassword: boolean;
      passwordChangedAt: Date | null;
    },
    tokenValidAfterMs?: number,
  ): Promise<void> {
    const existingValidAfter = user.passwordChangedAt ? user.passwordChangedAt.getTime() : 0;
    const state: UserAuthCacheState = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      isSuperAdmin: user.isSuperAdmin,
      isActive: user.isActive,
      mfaEnabled: user.mfaEnabled,
      mustChangePassword: user.mustChangePassword,
      tokenValidAfterMs: Math.max(existingValidAfter, tokenValidAfterMs ?? 0),
    };
    await this.writeCache(state);
  }

  /**
   * Immediately invalidates all active Access Tokens and Refresh Tokens for a user
   * (used on logout-all, password change, password reset, or security incident).
   */
  async invalidateAllUserSessions(userId: string, nowMs = Date.now()): Promise<number> {
    const result = await this.prisma.platform.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(nowMs),
      },
    });

    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        isSuperAdmin: true,
        isActive: true,
        mfaEnabled: true,
        mustChangePassword: true,
        passwordChangedAt: true,
      },
    });

    if (user) {
      await this.warmUserCache(user, nowMs);
    } else {
      await this.evictUserCache(userId);
    }

    return result.count;
  }

  /**
   * Immediately marks a user as suspended in Redis cache and revokes all refresh tokens
   * so any in-flight Access Token is rejected on the very next request (`AC-SEC-02`).
   */
  async markUserSuspended(userId: string): Promise<number> {
    const nowMs = Date.now();
    const result = await this.prisma.platform.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(nowMs),
      },
    });

    const existing = await this.getUserAuthState(userId);
    if (existing) {
      await this.writeCache({
        ...existing,
        isActive: false,
        tokenValidAfterMs: nowMs,
      });
    } else {
      await this.evictUserCache(userId);
    }

    return result.count;
  }

  async evictUserCache(userId: string): Promise<void> {
    try {
      await this.redis.del(AUTH_REDIS_KEYS.USER_STATE(userId));
    } catch (error) {
      this.logger.warn(`Failed to evict user auth state cache: ${(error as Error).message}`);
    }
  }

  private async writeCache(state: UserAuthCacheState): Promise<void> {
    try {
      await this.redis.set(
        AUTH_REDIS_KEYS.USER_STATE(state.id),
        JSON.stringify(state),
        AUTH_LIMITS.USER_STATE_CACHE_TTL_SECONDS,
      );
    } catch (error) {
      this.logger.warn(`Failed to write user auth state cache: ${(error as Error).message}`);
    }
  }
}
