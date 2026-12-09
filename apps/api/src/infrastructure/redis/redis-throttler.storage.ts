import { Injectable, Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import { RedisService } from './redis.service';

export interface ThrottlerStorageRecord {
  totalHits: number;
  timeToExpire: number;
  isBlocked: boolean;
  timeToBlockExpire: number;
}

/**
 * Redis-Backed Throttler Storage (Guardrail #2, SRS-IF-SW-02, NFR-03).
 * Uses the single Redis 7+ instance for distributed rate-limiting counters across API replicas.
 */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(RedisThrottlerStorage.name);

  constructor(private readonly redis: RedisService) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const windowSeconds = Math.max(1, Math.ceil(ttl / 1000));
    const redisKey = `versport:throttle:${throttlerName}:${key}`;
    const blockKey = `versport:throttle:block:${throttlerName}:${key}`;

    try {
      if (blockDuration > 0) {
        const remainingBlock = await this.redis.ttl(blockKey);
        if (remainingBlock > 0) {
          return {
            totalHits: limit + 1,
            timeToExpire: windowSeconds * 1000,
            isBlocked: true,
            timeToBlockExpire: remainingBlock * 1000,
          };
        }
      }

      const { count, ttlSeconds } = await this.redis.incrementWithWindow(redisKey, windowSeconds);
      const isOverLimit = count > limit;

      if (isOverLimit && blockDuration > 0) {
        const blockSeconds = Math.max(1, Math.ceil(blockDuration / 1000));
        await this.redis.set(blockKey, '1', blockSeconds);
        return {
          totalHits: count,
          timeToExpire: ttlSeconds * 1000,
          isBlocked: true,
          timeToBlockExpire: blockSeconds * 1000,
        };
      }

      return {
        totalHits: count,
        timeToExpire: ttlSeconds * 1000,
        isBlocked: false,
        timeToBlockExpire: 0,
      };
    } catch (error) {
      // Fail open on transient Redis blips so health/normal API traffic doesn't hard-crash;
      // auth login routes maintain their own dedicated strict rate limiter.
      this.logger.warn(`Redis throttler storage fallback: ${(error as Error).message}`);
      return {
        totalHits: 1,
        timeToExpire: windowSeconds * 1000,
        isBlocked: false,
        timeToBlockExpire: 0,
      };
    }
  }
}
